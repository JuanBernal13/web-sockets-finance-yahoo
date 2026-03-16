import { AlertRule } from '../entities/alert-rule.entity';
import { IRepository } from '../../../../shared/domain/interfaces';

export interface IAlertRuleRepository extends IRepository<AlertRule> {
  findByUserId(userId: string): Promise<AlertRule[]>;
  findActiveBySymbol(symbol: string): Promise<AlertRule[]>;
  findAllActive(): Promise<AlertRule[]>;
}

export const ALERT_RULE_REPOSITORY = Symbol('ALERT_RULE_REPOSITORY');
