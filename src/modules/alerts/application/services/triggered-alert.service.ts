import { Injectable, Inject } from '@nestjs/common';
import {
  ITriggeredAlertRepository,
  TRIGGERED_ALERT_REPOSITORY,
} from '../../domain/interfaces';
import { TriggeredAlert } from '../../domain/entities/triggered-alert.entity';
import { AlertStatus } from '../../../../shared/domain/enums';

@Injectable()
export class TriggeredAlertService {
  constructor(
    @Inject(TRIGGERED_ALERT_REPOSITORY)
    private readonly triggeredAlertRepository: ITriggeredAlertRepository,
  ) {}

  async create(
    alertRuleId: string,
    userId: string,
    symbol: string,
    triggerValue: number,
    eventTimestamp: Date,
  ): Promise<TriggeredAlert> {
    const alert = new TriggeredAlert();
    alert.alertRuleId = alertRuleId;
    alert.userId = userId;
    alert.symbol = symbol;
    alert.triggerValue = triggerValue;
    alert.eventTimestamp = eventTimestamp;
    alert.status = AlertStatus.PENDING;
    alert.deliveredAt = null;
    return this.triggeredAlertRepository.save(alert);
  }

  async markDelivered(id: string): Promise<TriggeredAlert> {
    const alert = await this.triggeredAlertRepository.findById(id);
    if (!alert) {
      return alert as unknown as TriggeredAlert;
    }
    alert.status = AlertStatus.DELIVERED;
    alert.deliveredAt = new Date();
    return this.triggeredAlertRepository.save(alert);
  }

  async markFailed(id: string): Promise<TriggeredAlert> {
    const alert = await this.triggeredAlertRepository.findById(id);
    if (!alert) {
      return alert as unknown as TriggeredAlert;
    }
    alert.status = AlertStatus.FAILED;
    return this.triggeredAlertRepository.save(alert);
  }

  async findByUserId(userId: string): Promise<TriggeredAlert[]> {
    return this.triggeredAlertRepository.findByUserId(userId);
  }

  async findAll(): Promise<TriggeredAlert[]> {
    return this.triggeredAlertRepository.findAll();
  }
}
