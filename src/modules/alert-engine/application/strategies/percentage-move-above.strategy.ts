import { Injectable } from '@nestjs/common';
import { IAlertConditionStrategy } from '../../domain/interfaces';
import { MarketEvent } from '../../../market-data/domain/entities/market-event.entity';
import { AlertRule } from '../../../alerts/domain/entities/alert-rule.entity';

@Injectable()
export class PercentageMoveAboveStrategy implements IAlertConditionStrategy {
  evaluate(event: MarketEvent, rule: AlertRule): boolean {
    return event.price > rule.thresholdValue;
  }
}
