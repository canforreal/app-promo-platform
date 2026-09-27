declare const mailAddressBrand: unique symbol;
declare const mailSubjectBrand: unique symbol;
declare const mailTemplateIdBrand: unique symbol;

export type MailAddress = string & { readonly [mailAddressBrand]: true };
export type MailSubject = string & { readonly [mailSubjectBrand]: true };
export type MailTemplateId = string & { readonly [mailTemplateIdBrand]: true };

export interface MailMessage {
  readonly to: MailAddress | readonly MailAddress[];
  readonly subject: MailSubject;
  readonly templateId: MailTemplateId;
  readonly data: Readonly<Record<string, unknown>>;
}

export interface MailSendResult {
  readonly messageId: string;
}

export interface MailProvider {
  send(message: MailMessage): Promise<MailSendResult>;
}

export function mailAddress(value: string): MailAddress {
  const normalized = value.trim().toLowerCase();
  if (
    normalized !== value.toLowerCase() ||
    normalized.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
  ) {
    throw new TypeError("Invalid mail address.");
  }
  return normalized as MailAddress;
}

export function mailSubject(value: string): MailSubject {
  const normalized = value.trim();
  if (
    normalized !== value ||
    normalized.length === 0 ||
    normalized.length > 998 ||
    /[\r\n]/.test(normalized)
  ) {
    throw new TypeError("Invalid mail subject.");
  }
  return normalized as MailSubject;
}

export function mailTemplateId(value: string): MailTemplateId {
  if (!/^[a-z][a-z0-9.-]{0,127}$/.test(value)) {
    throw new TypeError("Invalid mail template identifier.");
  }
  return value as MailTemplateId;
}
