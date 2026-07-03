/**
 * Recuperação de senha do dono — não existe fluxo de "esqueci minha senha"
 * pelo site (não há servidor de e-mail configurado). Se a senha for
 * esquecida, quem tiver acesso a este servidor roda:
 *
 *   node reset-owner-password.js "nova senha aqui"
 *
 * Isso substitui a senha salva no banco sem apagar barbeiros, serviços,
 * horários ou agendamentos.
 */
const crypto = require('node:crypto');
const db = require('./db');

const newPassword = process.argv[2];

if (!newPassword || newPassword.length < 4) {
  console.error('Uso: node reset-owner-password.js "nova senha (mínimo 4 caracteres)"');
  process.exit(1);
}

function hashPassword(pw) {
  return crypto.createHash('sha256').update(String(pw)).digest('hex');
}

const owner = db.prepare('SELECT * FROM owner WHERE id = 1').get();

if (!owner) {
  console.error('Nenhuma conta de dono existe ainda. Acesse /admin no site para criar uma pelo primeiro acesso.');
  process.exit(1);
}

db.prepare("UPDATE owner SET password_hash = ?, updated_at = datetime('now') WHERE id = 1").run(
  hashPassword(newPassword)
);

console.log(`Senha redefinida com sucesso para o dono "${owner.name}".`);
