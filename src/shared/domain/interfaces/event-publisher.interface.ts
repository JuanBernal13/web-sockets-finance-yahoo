export interface IEventPublisher {
  publish(channel: string, payload: unknown): Promise<void>;
}

export const EVENT_PUBLISHER = Symbol('EVENT_PUBLISHER');
