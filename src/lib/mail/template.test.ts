import assert from 'node:assert/strict';
import test from 'node:test';
import { certificateReadyMail, registrationMail } from './notices';
import { brandedEmail, escapeHtml, messageBlocks } from './template';
import { cleanSubject, mailRecipients } from './resend';

test('el correo usa los colores de JConf Perú y el duque inka', () => {
  const html = brandedEmail('Hola\n\nTu certificado <b>sigue</b> pendiente.', 2026);
  assert.match(html, /#dd0a37/);
  assert.match(html, /#0b0f28/);
  assert.match(html, /JCONF/);
  assert.match(html, /PERÚ/);
  assert.match(html, /https:\/\/www\.jconfperu\.com\/email\/duque-inka\.png/);
  assert.match(html, /Duque Inka/);
  assert.match(html, /Tu certificado &lt;b&gt;sigue&lt;\/b&gt; pendiente\./);
  assert.equal(html.includes('<b>sigue</b>'), false);
  assert.deepEqual(messageBlocks('Uno\n\nDos'), ['Uno', 'Dos']);
  assert.equal(escapeHtml(`"&<>`), '&quot;&amp;&lt;&gt;');
});

test('el grupo de correo no repite direcciones ni incluye revocados', () => {
  const people = [
    { email: 'Ana@Example.com', paymentStatus: 'paid', revokedAt: null },
    { email: 'ana@example.com', paymentStatus: 'paid', revokedAt: null },
    { email: null, paymentStatus: 'unpaid', revokedAt: null },
    { email: 'beta@example.com', paymentStatus: 'unpaid', revokedAt: null },
    { email: 'fuera@example.com', paymentStatus: 'paid', revokedAt: new Date() },
  ];
  assert.deepEqual(mailRecipients(people, 'paid'), { to: ['ana@example.com'], withoutEmail: 0 });
  assert.deepEqual(mailRecipients(people, 'todos'), { to: ['ana@example.com', 'beta@example.com'], withoutEmail: 1 });
  assert.equal(cleanSubject('  Hola\nJConf  '), 'Hola JConf');
});

test('un registro nuevo avisa al organizador y PAID avisa a la persona', () => {
  const review = registrationMail({
    year: 2026,
    name: 'Ana Pérez',
    email: 'ana@example.com',
    phone: '51999999999',
    githubLogin: 'ana',
  });
  assert.deepEqual(review.to, ['jose.diaz@joedayz.pe']);
  assert.match(review.subject, /Ana Pérez/);
  assert.match(review.text, /ana@example.com/);
  assert.match(review.text, /@ana/);
  assert.match(review.cta.href, /vista=lista/);
  const ready = certificateReadyMail({ year: 2026, name: 'Ana Pérez', email: 'ana@example.com' });
  assert.equal(ready?.to[0], 'ana@example.com');
  assert.match(ready?.text ?? '', /descarga tu certificado/);
  assert.equal(certificateReadyMail({ year: 2026, name: 'Ana Pérez', email: null }), null);
});
