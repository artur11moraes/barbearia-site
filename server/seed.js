const crypto = require('node:crypto');
const db = require('./db');

function hashPin(pin) {
  return crypto.createHash('sha256').update(String(pin)).digest('hex');
}

const barberCount = db.prepare('SELECT COUNT(*) AS n FROM barbers').get().n;
if (barberCount === 0) {
  const insertBarber = db.prepare(
    `INSERT INTO barbers (name, role_label, bio, photo_url, pin_hash)
     VALUES (?, ?, ?, ?, ?)`
  );
  insertBarber.run(
    'Arthur Shelby',
    'MASTER BARBER - CORTES CLÁSSICOS',
    'Mais de 15 anos de ofício, referência em cortes clássicos e navalha.',
    '',
    hashPin('1111')
  );
  insertBarber.run(
    'Lucas Viana',
    'SPECIALIST - BARBA & TERAPIA',
    'Especialista em barboterapia e modelagem de barba.',
    '',
    hashPin('2222')
  );
  insertBarber.run(
    'Marco Polo',
    'STYLE DIRECTOR - COMBO VIP',
    'Referência em visagismo e cortes de alta precisão.',
    '',
    hashPin('3333')
  );
  console.log('Seeded barbers (PINs: Arthur=1111, Lucas=2222, Marco=3333)');
} else {
  console.log('Barbers already seeded, skipping.');
}

const serviceCount = db.prepare('SELECT COUNT(*) AS n FROM services').get().n;
if (serviceCount === 0) {
  const insertService = db.prepare(
    'INSERT INTO services (name, price_cents, duration_min, sort_order) VALUES (?, ?, ?, ?)'
  );
  insertService.run('Corte Clássico', 12000, 45, 1);
  insertService.run('Barba Completa', 9000, 30, 2);
  insertService.run('Combo VIP', 19000, 75, 3);
  console.log('Seeded services.');
} else {
  console.log('Services already seeded, skipping.');
}

const hoursCount = db.prepare('SELECT COUNT(*) AS n FROM business_hours').get().n;
if (hoursCount === 0) {
  const insertHours = db.prepare(
    'INSERT INTO business_hours (weekday, is_closed, open_time, close_time) VALUES (?, ?, ?, ?)'
  );
  // 0=domingo, 1=segunda ... 6=sábado
  insertHours.run(0, 1, '09:00', '14:00'); // domingo fechado
  insertHours.run(1, 0, '09:00', '20:00');
  insertHours.run(2, 0, '09:00', '20:00');
  insertHours.run(3, 0, '09:00', '20:00');
  insertHours.run(4, 0, '09:00', '20:00');
  insertHours.run(5, 0, '09:00', '20:00');
  insertHours.run(6, 0, '08:00', '18:00'); // sábado
  console.log('Seeded business hours.');
} else {
  console.log('Business hours already seeded, skipping.');
}

console.log(
  'Conta do dono ainda não existe — acesse /admin no site para criá-la (nome + senha) no primeiro uso.'
);
