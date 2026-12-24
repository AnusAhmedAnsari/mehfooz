export interface EmailMessage {
  to: string | readonly string[];
  subject: string;
  text?: string;
  html?: string;
}

export interface EmailSendResult {
  providerMessageId: string;
  status: "accepted";
}

export interface EmailDeliveryEvent {
  eventId: string;
  providerMessageId: string;
  status: "delivered" | "bounced" | "complained" | "delivery_delayed";
  occurredAt: string;
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<EmailSendResult>;
}
