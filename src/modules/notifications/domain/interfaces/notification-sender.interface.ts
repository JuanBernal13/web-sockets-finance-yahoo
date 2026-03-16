export interface INotificationSender {
  sendToUser(userId: string, payload: unknown): void;
}

export const NOTIFICATION_SENDER = Symbol('NOTIFICATION_SENDER');
