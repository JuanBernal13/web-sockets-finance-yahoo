export interface IEventSubscriber {
  subscribe(channel: string, handler: (message: string) => void): Promise<void>;
  unsubscribe(channel: string): Promise<void>;
}

export const EVENT_SUBSCRIBER = Symbol('EVENT_SUBSCRIBER');
