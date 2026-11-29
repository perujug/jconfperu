import assert from 'node:assert/strict';
import test from 'node:test';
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
