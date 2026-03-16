import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { databaseConfig, redisConfig, appConfig, yahooConfig } from './config/configuration';
import { RedisEventPublisher, RedisEventSubscriber } from './infrastructure/redis';
import { EVENT_PUBLISHER } from './domain/interfaces/event-publisher.interface';
import { EVENT_SUBSCRIBER } from './domain/interfaces/event-subscriber.interface';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, redisConfig, appConfig, yahooConfig],
      envFilePath: '.env',
    }),
  ],
  providers: [
    {
      provide: EVENT_PUBLISHER,
      useClass: RedisEventPublisher,
    },
    {
      provide: EVENT_SUBSCRIBER,
      useClass: RedisEventSubscriber,
    },
  ],
  exports: [EVENT_PUBLISHER, EVENT_SUBSCRIBER],
})
export class SharedModule {}
