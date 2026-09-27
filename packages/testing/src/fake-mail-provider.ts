import type {
  MailMessage,
  MailProvider,
  MailSendResult,
} from "@app-promo/shared";

export class FakeMailProvider implements MailProvider {
  readonly messages: MailMessage[] = [];

  async send(message: MailMessage): Promise<MailSendResult> {
    const captured: MailMessage = {
      ...message,
      data: { ...message.data },
      to: Array.isArray(message.to) ? [...message.to] : message.to,
    };
    this.messages.push(captured);
    return { messageId: `fake-mail-${this.messages.length}` };
  }
}
