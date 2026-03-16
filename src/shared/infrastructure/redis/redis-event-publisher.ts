import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { IEventPublisher } from '../../domain/interfaces';

@Injectable()
export class RedisEventPublisher implements IEventPublisher, OnModuleDestroy {
  private readonly client: Redis;
  private readonly logger = new Logger(RedisEventPublisher.name);

  constructor(private readonly configService: ConfigService) {
    this.client = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
    });
  }

  async publish(channel: string, payload: unknown): Promise<void> {
    const message = JSON.stringify(payload);
    await this.client.publish(channel, message);
    this.logger.debug(`Published to ${channel}: ${message}`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }
}
