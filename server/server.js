const crypto = require('node:crypto');
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const db = require('./db');

const PORT = process.env.PORT || 3000;
// Em produção, o frontend (Netlify) e o backend (Render/Railway/etc.) vivem
// em domínios diferentes, então o navegador só manda o cookie de sessão de
// volta se a origem for explicitamente liberada aqui via CORS.
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const SLOT_INTERVAL_MIN = 30;
const DAY_ABBR = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const MONTH_ABBR = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const TIME_RE = /^\d{2}:\d{2}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PIN_RE = /^\d{4}$/;

function hashSecret(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function normalizePhone(phone) {
  return String(phone || '').replace(/\D/g, '');
}

function toISODate(d) {
  return d.toISOString().slice(0, 10);
}

function weekdayOf(dateStr) {
  return new Date(`${dateStr}T00:00:00`).getDay();
}

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function todayISO() {
  return toISODate(new Date());
}

/** All bookable times for a given date, based on that weekday's business hours. */
function generateSlotTimes(dateStr) {
  const weekday = weekdayOf(dateStr);
  const hours = db.prepare('SELECT * FROM business_hours WHERE weekday = ?').get(weekday);
  if (!hours || hours.is_closed) return { closed: true, times: [] };

  const openMin = timeToMinutes(hours.open_time);
  const closeMin = timeToMinutes(hours.close_time);
  const times = [];
  for (let m = openMin; m < closeMin; m += SLOT_INTERVAL_MIN) times.push(minutesToTime(m));

  if (dateStr === todayISO()) {
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    return { closed: false, times: times.filter((t) => timeToMinutes(t) > nowMin) };
  }

  return { closed: false, times };
}

function nextDates(count) {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = toISODate(d);
    const label = i === 0 ? 'HOJE' : i === 1 ? 'AMANHÃ' : DAY_ABBR[d.getDay()];
    const hours = db.prepare('SELECT is_closed FROM business_hours WHERE weekday = ?').get(d.getDay());
    dates.push({
      date: dateStr,
      label,
      dayNum: String(d.getDate()).padStart(2, '0'),
      monthAbbr: MONTH_ABBR[d.getMonth()],
      closed: !!hours?.is_closed,
    });
  }
  return dates;
}

const app = express();
app.set('trust proxy', 1); // necessário no Render/Railway para cookies "secure" funcionarem atrás do proxy
app.use(express.json());
app.use(cors({ origin: ALLOWED_ORIGIN, credentials: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'barber-co-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 8,
      // Cross-site (Netlify -> Render) só manda cookie de volta com
      // SameSite=None, e isso exige Secure (só funciona em HTTPS).
      secure: IS_PRODUCTION,
      sameSite: IS_PRODUCTION ? 'none' : 'lax',
    },
  })
);

// ============================================================
//  Público — vitrine (serviços, equipe, horários, agendamento)
// ============================================================

app.get('/api/services', (req, res) => {
  const services = db
    .prepare('SELECT id, name, price_cents, duration_min FROM services WHERE active = 1 ORDER BY sort_order')
    .all();
  res.json(services);
});

app.get('/api/barbers', (req, res) => {
  const barbers = db
    .prepare('SELECT id, name, role_label, bio, photo_url FROM barbers WHERE active = 1 ORDER BY id')
    .all();
  res.json(barbers);
});

app.get('/api/business-hours', (req, res) => {
  const rows = db.prepare('SELECT * FROM business_hours ORDER BY weekday').all();
  res.json(
    rows.map((r) => ({
      weekday: r.weekday,
      isClosed: !!r.is_closed,
      openTime: r.open_time,
      closeTime: r.close_time,
    }))
  );
});

app.get('/api/dates', (req, res) => {
  res.json(nextDates(3));
});

app.get('/api/availability', (req, res) => {
  const { date, barberId } = req.query;
  if (!date || !DATE_RE.test(date)) {
    return res.status(400).json({ error: 'Uma data válida (YYYY-MM-DD) é obrigatória.' });
  }

  const { closed, times } = generateSlotTimes(date);
  if (closed) return res.json({ closed: true, slots: [] });

  if (barberId) {
    const barber = db.prepare('SELECT id FROM barbers WHERE id = ? AND active = 1').get(barberId);
    if (!barber) return res.status(404).json({ error: 'Barbeiro não encontrado.' });

    const booked = new Set(
      db
        .prepare("SELECT time FROM bookings WHERE barber_id = ? AND date = ? AND status = 'confirmed'")
        .all(barberId, date)
        .map((r) => r.time)
    );
    return res.json({ closed: false, slots: times.map((time) => ({ time, available: !booked.has(time) })) });
  }

  const totalBarbers = db.prepare('SELECT COUNT(*) AS n FROM barbers WHERE active = 1').get().n;
  const bookedCounts = db
    .prepare(
      `SELECT bo.time, COUNT(*) AS n FROM bookings bo
       JOIN barbers b ON b.id = bo.barber_id
       WHERE bo.date = ? AND bo.status = 'confirmed' AND b.active = 1
       GROUP BY bo.time`
    )
    .all(date);
  const bookedMap = Object.fromEntries(bookedCounts.map((r) => [r.time, r.n]));

  res.json({
    closed: false,
    slots: times.map((time) => ({ time, available: (bookedMap[time] || 0) < totalBarbers })),
  });
});

app.post('/api/bookings', (req, res) => {
  const { name, phone, serviceId, customServiceText, barberId, date, time } = req.body || {};

  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Nome é obrigatório.' });
  if (!phone || !String(phone).trim()) return res.status(400).json({ error: 'WhatsApp é obrigatório.' });
  if (!date || !DATE_RE.test(date)) return res.status(400).json({ error: 'Data inválida.' });
  if (!time || !TIME_RE.test(time)) return res.status(400).json({ error: 'Horário inválido.' });

  const { closed, times } = generateSlotTimes(date);
  if (closed || !times.includes(time)) {
    return res.status(400).json({ error: 'Esse horário não está disponível para a data escolhida.' });
  }

  let service = null;
  if (serviceId) {
    service = db.prepare('SELECT * FROM services WHERE id = ? AND active = 1').get(serviceId);
    if (!service) return res.status(400).json({ error: 'Serviço não encontrado.' });
  } else if (!customServiceText || !String(customServiceText).trim()) {
    return res.status(400).json({ error: 'Selecione um serviço ou descreva o que você precisa.' });
  }

  let assignedBarber;
  if (barberId) {
    const requested = db.prepare('SELECT id, name FROM barbers WHERE id = ? AND active = 1').get(barberId);
    if (!requested) return res.status(400).json({ error: 'Barbeiro não encontrado.' });
    const taken = db
      .prepare("SELECT 1 FROM bookings WHERE barber_id = ? AND date = ? AND time = ? AND status = 'confirmed'")
      .get(barberId, date, time);
    if (taken) {
      return res.status(409).json({ error: 'Esse barbeiro já está ocupado nesse horário. Escolha outro horário ou barbeiro.' });
    }
    assignedBarber = requested;
  } else {
    assignedBarber = db
      .prepare(
        `SELECT id, name FROM barbers
         WHERE active = 1 AND id NOT IN (
           SELECT barber_id FROM bookings WHERE date = ? AND time = ? AND status = 'confirmed'
         )
         ORDER BY id LIMIT 1`
      )
      .get(date, time);
    if (!assignedBarber) {
      return res.status(409).json({ error: 'Esse horário acabou de ser preenchido. Escolha outro horário.' });
    }
  }

  const confirmationCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  const serviceName = service ? service.name : `${String(customServiceText).trim()} (a combinar)`;

  try {
    db.prepare(
      `INSERT INTO bookings (confirmation_code, client_name, client_phone, service_id, custom_service_text, barber_id, date, time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      confirmationCode,
      String(name).trim(),
      String(phone).trim(),
      service ? service.id : null,
      service ? null : String(customServiceText).trim(),
      assignedBarber.id,
      date,
      time
    );
  } catch (err) {
    // Unique index on (barber_id, date, time) guards against a race between the
    // availability check above and the insert.
    return res.status(409).json({ error: 'Esse horário acabou de ser preenchido. Escolha outro horário.' });
  }

  res.status(201).json({
    confirmationCode,
    barberName: assignedBarber.name,
    serviceName,
    date,
    time,
  });
});

// Cancelamento feito pelo próprio cliente, sem precisar de login — precisa
// acertar o código de confirmação E o telefone usado no agendamento.
app.post('/api/bookings/cancel', (req, res) => {
  const { confirmationCode, phone } = req.body || {};
  if (!confirmationCode || !phone) {
    return res.status(400).json({ error: 'Informe o código de confirmação e o telefone.' });
  }

  const booking = db
    .prepare("SELECT * FROM bookings WHERE confirmation_code = ? AND status = 'confirmed'")
    .get(String(confirmationCode).trim().toUpperCase());

  if (!booking || normalizePhone(booking.client_phone) !== normalizePhone(phone)) {
    return res.status(404).json({ error: 'Agendamento não encontrado. Confira o código e o telefone.' });
  }

  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
  res.json({ ok: true });
});

// ============================================================
//  Barbeiro — cada barbeiro só vê/gerencia a própria agenda
// ============================================================

function requireBarberAuth(req, res, next) {
  if (!req.session.barberId) return res.status(401).json({ error: 'Não autenticado.' });
  next();
}

app.post('/api/barber/login', (req, res) => {
  const { barberId, pin } = req.body || {};
  const barber = db.prepare('SELECT * FROM barbers WHERE id = ? AND active = 1').get(barberId);
  if (!barber || barber.pin_hash !== hashSecret(pin)) {
    return res.status(401).json({ error: 'PIN inválido.' });
  }
  req.session.barberId = barber.id;
  res.json({ id: barber.id, name: barber.name, roleLabel: barber.role_label });
});

app.post('/api/barber/logout', (req, res) => {
  delete req.session.barberId;
  res.json({ ok: true });
});

app.get('/api/barber/me', (req, res) => {
  if (!req.session.barberId) return res.json(null);
  const barber = db
    .prepare('SELECT id, name, role_label FROM barbers WHERE id = ? AND active = 1')
    .get(req.session.barberId);
  res.json(barber || null);
});

app.get('/api/barber/bookings', requireBarberAuth, (req, res) => {
  const bookings = db
    .prepare(
      `SELECT bo.id, bo.confirmation_code, bo.client_name, bo.client_phone, bo.date, bo.time, bo.status,
              COALESCE(s.name, bo.custom_service_text) AS service_name, s.price_cents
       FROM bookings bo
       LEFT JOIN services s ON s.id = bo.service_id
       WHERE bo.barber_id = ? AND bo.status = 'confirmed'
       ORDER BY bo.date, bo.time`
    )
    .all(req.session.barberId);
  res.json(bookings);
});

app.post('/api/barber/bookings/:id/cancel', requireBarberAuth, (req, res) => {
  const booking = db
    .prepare('SELECT * FROM bookings WHERE id = ? AND barber_id = ?')
    .get(req.params.id, req.session.barberId);
  if (!booking) return res.status(404).json({ error: 'Agendamento não encontrado.' });
  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
  res.json({ ok: true });
});

// ============================================================
//  Dono — conta única, gerencia serviços, equipe e horários
// ============================================================

function requireOwnerAuth(req, res, next) {
  if (!req.session.isOwner) return res.status(401).json({ error: 'Não autenticado.' });
  next();
}

app.get('/api/owner/status', (req, res) => {
  const owner = db.prepare('SELECT id FROM owner WHERE id = 1').get();
  res.json({ exists: !!owner });
});

app.get('/api/owner/me', (req, res) => {
  if (!req.session.isOwner) return res.json(null);
  const owner = db.prepare('SELECT name FROM owner WHERE id = 1').get();
  res.json(owner || null);
});

app.post('/api/owner/setup', (req, res) => {
  const existing = db.prepare('SELECT id FROM owner WHERE id = 1').get();
  if (existing) return res.status(400).json({ error: 'Uma conta de dono já existe.' });

  const { name, password } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Informe seu nome.' });
  if (!password || String(password).length < 4) {
    return res.status(400).json({ error: 'A senha precisa ter no mínimo 4 caracteres.' });
  }

  db.prepare('INSERT INTO owner (id, name, password_hash) VALUES (1, ?, ?)').run(
    String(name).trim(),
    hashSecret(password)
  );
  req.session.isOwner = true;
  res.status(201).json({ name: String(name).trim() });
});

app.post('/api/owner/login', (req, res) => {
  const owner = db.prepare('SELECT * FROM owner WHERE id = 1').get();
  if (!owner) return res.status(404).json({ error: 'Conta do dono ainda não foi criada.' });

  const { password } = req.body || {};
  if (owner.password_hash !== hashSecret(password)) {
    return res.status(401).json({ error: 'Senha incorreta.' });
  }
  req.session.isOwner = true;
  res.json({ name: owner.name });
});

app.post('/api/owner/logout', (req, res) => {
  delete req.session.isOwner;
  res.json({ ok: true });
});

app.post('/api/owner/change-password', requireOwnerAuth, (req, res) => {
  const owner = db.prepare('SELECT * FROM owner WHERE id = 1').get();
  const { currentPassword, newPassword } = req.body || {};

  if (owner.password_hash !== hashSecret(currentPassword)) {
    return res.status(401).json({ error: 'Senha atual incorreta.' });
  }
  if (!newPassword || String(newPassword).length < 4) {
    return res.status(400).json({ error: 'A nova senha precisa ter no mínimo 4 caracteres.' });
  }

  db.prepare("UPDATE owner SET password_hash = ?, updated_at = datetime('now') WHERE id = 1").run(
    hashSecret(newPassword)
  );
  res.json({ ok: true });
});

// ---------- Dono: serviços ----------

app.get('/api/admin/services', requireOwnerAuth, (req, res) => {
  res.json(db.prepare('SELECT * FROM services ORDER BY sort_order').all());
});

app.post('/api/admin/services', requireOwnerAuth, (req, res) => {
  const { name, priceCents, durationMin } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Nome do serviço é obrigatório.' });
  if (!Number.isInteger(priceCents) || priceCents < 0) {
    return res.status(400).json({ error: 'Preço inválido.' });
  }
  if (!Number.isInteger(durationMin) || durationMin <= 0) {
    return res.status(400).json({ error: 'Duração inválida.' });
  }

  const nextSort = db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM services').get().n;
  const { lastInsertRowid } = db
    .prepare('INSERT INTO services (name, price_cents, duration_min, sort_order) VALUES (?, ?, ?, ?)')
    .run(String(name).trim(), priceCents, durationMin, nextSort);
  res.status(201).json(db.prepare('SELECT * FROM services WHERE id = ?').get(lastInsertRowid));
});

app.put('/api/admin/services/:id', requireOwnerAuth, (req, res) => {
  const service = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
  if (!service) return res.status(404).json({ error: 'Serviço não encontrado.' });

  const { name, priceCents, durationMin, active } = req.body || {};
  db.prepare('UPDATE services SET name = ?, price_cents = ?, duration_min = ?, active = ? WHERE id = ?').run(
    name != null ? String(name).trim() : service.name,
    Number.isInteger(priceCents) ? priceCents : service.price_cents,
    Number.isInteger(durationMin) ? durationMin : service.duration_min,
    active != null ? (active ? 1 : 0) : service.active,
    service.id
  );
  res.json(db.prepare('SELECT * FROM services WHERE id = ?').get(service.id));
});

app.delete('/api/admin/services/:id', requireOwnerAuth, (req, res) => {
  const service = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
  if (!service) return res.status(404).json({ error: 'Serviço não encontrado.' });
  // Soft delete: bookings antigas continuam referenciando o serviço original.
  db.prepare('UPDATE services SET active = 0 WHERE id = ?').run(service.id);
  res.json({ ok: true });
});

// ---------- Dono: equipe ----------

app.get('/api/admin/barbers', requireOwnerAuth, (req, res) => {
  res.json(db.prepare('SELECT id, name, role_label, bio, photo_url, active FROM barbers ORDER BY id').all());
});

app.post('/api/admin/barbers', requireOwnerAuth, (req, res) => {
  const { name, roleLabel, bio, photoUrl, pin } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Nome é obrigatório.' });
  if (!roleLabel || !String(roleLabel).trim()) return res.status(400).json({ error: 'Especialidade é obrigatória.' });
  if (!pin || !PIN_RE.test(pin)) return res.status(400).json({ error: 'PIN deve ter exatamente 4 dígitos.' });

  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO barbers (name, role_label, bio, photo_url, pin_hash) VALUES (?, ?, ?, ?, ?)`
    )
    .run(String(name).trim(), String(roleLabel).trim(), bio || '', photoUrl || '', hashSecret(pin));
  res
    .status(201)
    .json(db.prepare('SELECT id, name, role_label, bio, photo_url, active FROM barbers WHERE id = ?').get(lastInsertRowid));
});

app.put('/api/admin/barbers/:id', requireOwnerAuth, (req, res) => {
  const barber = db.prepare('SELECT * FROM barbers WHERE id = ?').get(req.params.id);
  if (!barber) return res.status(404).json({ error: 'Barbeiro não encontrado.' });

  const { name, roleLabel, bio, photoUrl, active } = req.body || {};

  if (active === false || active === 0) {
    const activeCount = db.prepare('SELECT COUNT(*) AS n FROM barbers WHERE active = 1 AND id != ?').get(barber.id).n;
    if (activeCount === 0) {
      return res.status(400).json({ error: 'Não é possível desativar o último barbeiro ativo.' });
    }
  }

  db.prepare(
    'UPDATE barbers SET name = ?, role_label = ?, bio = ?, photo_url = ?, active = ? WHERE id = ?'
  ).run(
    name != null ? String(name).trim() : barber.name,
    roleLabel != null ? String(roleLabel).trim() : barber.role_label,
    bio != null ? bio : barber.bio,
    photoUrl != null ? photoUrl : barber.photo_url,
    active != null ? (active ? 1 : 0) : barber.active,
    barber.id
  );
  res.json(
    db.prepare('SELECT id, name, role_label, bio, photo_url, active FROM barbers WHERE id = ?').get(barber.id)
  );
});

app.post('/api/admin/barbers/:id/reset-pin', requireOwnerAuth, (req, res) => {
  const barber = db.prepare('SELECT * FROM barbers WHERE id = ?').get(req.params.id);
  if (!barber) return res.status(404).json({ error: 'Barbeiro não encontrado.' });

  const { pin } = req.body || {};
  if (!pin || !PIN_RE.test(pin)) return res.status(400).json({ error: 'PIN deve ter exatamente 4 dígitos.' });

  db.prepare('UPDATE barbers SET pin_hash = ? WHERE id = ?').run(hashSecret(pin), barber.id);
  res.json({ ok: true });
});

app.delete('/api/admin/barbers/:id', requireOwnerAuth, (req, res) => {
  const barber = db.prepare('SELECT * FROM barbers WHERE id = ?').get(req.params.id);
  if (!barber) return res.status(404).json({ error: 'Barbeiro não encontrado.' });

  const activeCount = db.prepare('SELECT COUNT(*) AS n FROM barbers WHERE active = 1 AND id != ?').get(barber.id).n;
  if (activeCount === 0) {
    return res.status(400).json({ error: 'Não é possível remover o último barbeiro ativo.' });
  }

  db.prepare('UPDATE barbers SET active = 0 WHERE id = ?').run(barber.id);
  res.json({ ok: true });
});

// ---------- Dono: horário de funcionamento ----------

app.put('/api/admin/business-hours', requireOwnerAuth, (req, res) => {
  const entries = req.body;
  if (!Array.isArray(entries) || entries.length !== 7) {
    return res.status(400).json({ error: 'Envie os 7 dias da semana.' });
  }

  const seen = new Set();
  for (const entry of entries) {
    const { weekday, isClosed, openTime, closeTime } = entry || {};
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6 || seen.has(weekday)) {
      return res.status(400).json({ error: 'Dias da semana inválidos ou duplicados.' });
    }
    seen.add(weekday);
    if (!isClosed) {
      if (!TIME_RE.test(openTime) || !TIME_RE.test(closeTime)) {
        return res.status(400).json({ error: `Horário inválido para o dia ${weekday}.` });
      }
      if (timeToMinutes(openTime) >= timeToMinutes(closeTime)) {
        return res.status(400).json({ error: `O horário de abertura deve ser antes do fechamento (dia ${weekday}).` });
      }
    }
  }

  for (const entry of entries) {
    db.prepare(
      'UPDATE business_hours SET is_closed = ?, open_time = ?, close_time = ? WHERE weekday = ?'
    ).run(entry.isClosed ? 1 : 0, entry.openTime || '09:00', entry.closeTime || '20:00', entry.weekday);
  }

  res.json({ ok: true });
});

// ---------- Dono: visão geral de agendamentos ----------

app.get('/api/admin/bookings', requireOwnerAuth, (req, res) => {
  const bookings = db
    .prepare(
      `SELECT bo.id, bo.confirmation_code, bo.client_name, bo.client_phone, bo.date, bo.time, bo.status,
              COALESCE(s.name, bo.custom_service_text) AS service_name, s.price_cents,
              b.name AS barber_name
       FROM bookings bo
       LEFT JOIN services s ON s.id = bo.service_id
       JOIN barbers b ON b.id = bo.barber_id
       WHERE bo.status = 'confirmed'
       ORDER BY bo.date, bo.time`
    )
    .all();
  res.json(bookings);
});

app.post('/api/admin/bookings/:id/cancel', requireOwnerAuth, (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Agendamento não encontrado.' });
  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
  res.json({ ok: true });
});

// ============================================================
//  Frontend estático (build do React) — só localmente
// ============================================================
// Em produção real, o frontend é hospedado separadamente (Netlify) e este
// servidor só responde /api. Rodando local com `node server.js` depois de
// `npm run build` em web/, esse bloco serve o site inteiro num só endereço
// se a pasta web/dist existir.

const fs = require('node:fs');
const webDist = path.join(__dirname, '..', 'web', 'dist');

if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  // Rotas do lado do cliente (/, /barber, /admin) são tratadas pelo React
  // Router — sempre devolve index.html para qualquer GET que não seja /api.
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Barber & Co. server running at http://localhost:${PORT}`);
});
