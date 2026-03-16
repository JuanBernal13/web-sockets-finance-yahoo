import { TriggeredAlert } from '../entities/triggered-alert.entity';
import { IRepository } from '../../../../shared/domain/interfaces';

export interface ITriggeredAlertRepository extends IRepository<TriggeredAlert> {
  findByUserId(userId: string): Promise<TriggeredAlert[]>;
  findByAlertRuleId(alertRuleId: string): Promise<TriggeredAlert[]>;
}

export const TRIGGERED_ALERT_REPOSITORY = Symbol('TRIGGERED_ALERT_REPOSITORY');
