import { CONTACT_EMAILS } from '@lib/site';
import { sendBrandedEmails } from './resend';

const reviewer = CONTACT_EMAILS[0]?.email ?? '';

export type RegistrationNotice = {
  year: number;
  name: string;
  email: string | null;
  phone: string | null;
  githubLogin: string;
};

export type ReadyNotice = {
  year: number;
  name: string;
  email: string | null;
};

export function registrationMail(input: RegistrationNotice) {
  const admin = `https://www.jconfperu.com/admin/certificados/?year=${input.year}&vista=lista`;
  return {
    to: reviewer ? [reviewer] : [],
    subject: `Registro por validar: ${input.name}`,
    year: input.year,
    replyTo: input.email ?? undefined,
    cta: { href: admin, label: 'Revisar registro' },
    text: [
      'Hay un registro nuevo pendiente de validación.',
      '',
      `Nombre: ${input.name}`,
      `Correo: ${input.email || 'No indicó correo'}`,
      `Celular: ${input.phone || 'No indicó celular'}`,
      `GitHub: @${input.githubLogin}`,
      '',
      'Cuando confirmes su participación, márcalo como PAID.',
    ].join('\n'),
  };
}

export function certificateReadyMail(input: ReadyNotice) {
  if (!input.email) return null;
  return {
    to: [input.email],
    subject: `Ya puedes descargar tu certificado de JConf Perú ${input.year}`,
    year: input.year,
    text: `Hola ${input.name}.\n\nTu participación en JConf Perú ${input.year} ya está validada. Entra a Mi JConf Perú y descarga tu certificado:\nhttps://www.jconfperu.com/mi/`,
  };
}

export async function notifyRegistration(input: RegistrationNotice): Promise<void> {
  const mail = registrationMail(input);
  if (mail.to.length === 0) return;
  try {
    await sendBrandedEmails(mail);
  } catch {
    // El registro ya quedó guardado. Un fallo de correo no lo deshace.
  }
}

export async function notifyCertificateReady(input: ReadyNotice): Promise<void> {
  const mail = certificateReadyMail(input);
  if (!mail) return;
  try {
    await sendBrandedEmails(mail);
  } catch {
    // El estado PAID ya quedó guardado.
  }
}
