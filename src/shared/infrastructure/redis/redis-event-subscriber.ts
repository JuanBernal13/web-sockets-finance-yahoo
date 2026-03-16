import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { IEventSubscriber } from '../../domain/interfaces';

@Injectable()
export class RedisEventSubscriber implements IEventSubscriber, OnModuleDestroy {
  private readonly client: Redis;
  private readonly logger = new Logger(RedisEventSubscriber.name);
  private readonly handlers = new Map<string, (message: string) => void>();

  constructor(private readonly configService: ConfigService) {
    this.client = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
    });

    this.client.on('message', (channel: string, message: string) => {
      const handler = this.handlers.get(channel);
      if (handler) {
        handler(message);
      }
    });
  }

  async subscribe(
    channel: string,
    handler: (message: string) => void,
  ): Promise<void> {
    this.handlers.set(channel, handler);
    await this.client.subscribe(channel);
    this.logger.log(`Subscribed to channel: ${channel}`);
  }

  async unsubscribe(channel: string): Promise<void> {
    this.handlers.delete(channel);
    await this.client.unsubscribe(channel);
    this.logger.log(`Unsubscribed from channel: ${channel}`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }
}
