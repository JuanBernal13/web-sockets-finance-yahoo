import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SharedModule } from './shared/shared.module';
import { UsersModule } from './modules/users/users.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { MarketDataModule } from './modules/market-data/market-data.module';
import { AlertEngineModule } from './modules/alert-engine/alert-engine.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { HealthController } from './shared/infrastructure/controllers/health.controller';
import { UserOrmEntity } from './modules/users/infrastructure/entities/user.orm-entity';
import { AlertRuleOrmEntity } from './modules/alerts/infrastructure/entities/alert-rule.orm-entity';
import { TriggeredAlertOrmEntity } from './modules/alerts/infrastructure/entities/triggered-alert.orm-entity';

@Module({
  imports: [
    SharedModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_DATABASE', 'financial_alerts'),
        entities: [UserOrmEntity, AlertRuleOrmEntity, TriggeredAlertOrmEntity],
        synchronize: configService.get<string>('DB_SYNCHRONIZE', 'true') === 'true',
        logging: configService.get<string>('DB_LOGGING', 'false') === 'true',
      }),
    }),
    UsersModule,
    AlertsModule,
    MarketDataModule,
    AlertEngineModule,
    NotificationsModule,
    RealtimeModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
