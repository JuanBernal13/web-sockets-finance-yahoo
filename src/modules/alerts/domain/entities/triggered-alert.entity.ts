import { AlertStatus } from '../../../../shared/domain/enums';

export class TriggeredAlert {
  id: string;
  alertRuleId: string;
  userId: string;
  symbol: string;
  triggerValue: number;
  eventTimestamp: Date;
  deliveredAt: Date | null;
  status: AlertStatus;
  createdAt: Date;
}
