import { ConditionType } from '../../../../shared/domain/enums';

export class AlertRule {
  id: string;
  userId: string;
  assetSymbol: string;
  conditionType: ConditionType;
  thresholdValue: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
