import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertRuleOrmEntity } from './infrastructure/entities/alert-rule.orm-entity';
import { TriggeredAlertOrmEntity } from './infrastructure/entities/triggered-alert.orm-entity';
import { TypeOrmAlertRuleRepository } from './infrastructure/repositories/typeorm-alert-rule.repository';
import { TypeOrmTriggeredAlertRepository } from './infrastructure/repositories/typeorm-triggered-alert.repository';
import { AlertRuleService } from './application/services/alert-rule.service';
import { TriggeredAlertService } from './application/services/triggered-alert.service';
import { AlertController } from './infrastructure/controllers/alert.controller';
import { ALERT_RULE_REPOSITORY, TRIGGERED_ALERT_REPOSITORY } from './domain/interfaces';

@Module({
  imports: [
    TypeOrmModule.forFeature([AlertRuleOrmEntity, TriggeredAlertOrmEntity]),
  ],
  controllers: [AlertController],
  providers: [
    AlertRuleService,
    TriggeredAlertService,
    {
      provide: ALERT_RULE_REPOSITORY,
      useClass: TypeOrmAlertRuleRepository,
    },
    {
      provide: TRIGGERED_ALERT_REPOSITORY,
      useClass: TypeOrmTriggeredAlertRepository,
    },
  ],
  exports: [AlertRuleService, TriggeredAlertService],
})
export class AlertsModule {}
