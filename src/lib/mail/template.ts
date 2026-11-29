import { SITE } from '@lib/site';

const RED = '#dd0a37';
const INK = '#0b0f28';
const PAPER = '#ffffff';
const CANVAS = '#f4f5f7';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function messageBlocks(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
}

function paragraphs(text: string): string {
  return messageBlocks(text)
    .map((block) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${INK};">${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function word(label: string, background: string): string {
  return `<td style="background:${background};color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:900;letter-spacing:0.04em;padding:6px 8px;">${label}</td>`;
}

/** Correo HTML con la marca de JConf Perú. El duque sale del sitio publicado. */
export function brandedEmail(text: string, year: number, cta?: { href: string; label: string }): string {
  const duke = 'https://www.jconfperu.com/email/duque-inka.png';
  const action = cta ?? { href: `${SITE.url}/certificado/${year}/`, label: 'Ver mi certificado' };
  return `<!DOCTYPE html>
<html lang="es">
<body style="margin:0;padding:0;background:${CANVAS};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CANVAS};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${PAPER};">
<tr><td style="background:${INK};padding:28px 28px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr>
<td valign="middle">
<table role="presentation" cellpadding="0" cellspacing="0">
<tr>${word('JCONF', '#111111')}<td style="width:6px;"></td>${word('PERÚ', RED)}<td style="width:6px;"></td>${word(String(year), '#111111')}</tr>
</table>
<p style="margin:14px 0 0;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:0.08em;">SÁBADO 28 DE NOVIEMBRE</p>
</td>
<td valign="middle" align="right" width="120">
<img src="${duke}" width="132" height="132" alt="Duque Inka de Peru JUG" style="display:block;border:0;width:132px;height:132px;">
</td>
</tr>
</table>
</td></tr>
<tr><td style="height:4px;background:${RED};font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:32px 28px 8px;font-family:Arial,Helvetica,sans-serif;">
${paragraphs(text)}
</td></tr>
<tr><td style="padding:8px 28px 28px;font-family:Arial,Helvetica,sans-serif;">
<a href="${escapeHtml(action.href)}" style="display:inline-block;background:${RED};color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:12px 18px;">${escapeHtml(action.label)}</a>
</td></tr>
<tr><td style="background:${INK};padding:18px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#d7d9e4;">
JConf Perú · Peru JUG<br>
<a href="${SITE.url}" style="color:#ff4d6d;text-decoration:none;">jconfperu.com</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
