import { Injectable, Inject, Logger, OnModuleInit } from '@nestjs/common';
import {
  IEventSubscriber,
  EVENT_SUBSCRIBER,
} from '../../../../shared/domain/interfaces';
import { REDIS_CHANNELS } from '../../../../shared/constants';
import {
  INotificationSender,
  NOTIFICATION_SENDER,
} from '../../domain/interfaces';

@Injectable()
export class NotificationDispatcherService implements OnModuleInit {
  private readonly logger = new Logger(NotificationDispatcherService.name);

  constructor(
    @Inject(EVENT_SUBSCRIBER)
    private readonly eventSubscriber: IEventSubscriber,
    @Inject(NOTIFICATION_SENDER)
    private readonly notificationSender: INotificationSender,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.eventSubscriber.subscribe(
      REDIS_CHANNELS.ALERTS_TRIGGERED,
      (message: string) => {
        this.handleTriggeredAlert(message);
      },
    );
    this.logger.log('Notification dispatcher subscribed to triggered alerts');
  }

  private handleTriggeredAlert(message: string): void {
    const payload = JSON.parse(message);
    const userId = payload.userId as string;

    this.notificationSender.sendToUser(userId, {
      type: 'ALERT_TRIGGERED',
      data: payload,
      timestamp: new Date().toISOString(),
    });

    this.logger.log(`Notification dispatched to user: ${userId}`);
  }
}
