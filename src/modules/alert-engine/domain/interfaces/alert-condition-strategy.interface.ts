import { MarketEvent } from '../../../market-data/domain/entities/market-event.entity';
import { AlertRule } from '../../../alerts/domain/entities/alert-rule.entity';

export interface IAlertConditionStrategy {
  evaluate(event: MarketEvent, rule: AlertRule): boolean;
}

export const ALERT_CONDITION_STRATEGIES = Symbol('ALERT_CONDITION_STRATEGIES');
