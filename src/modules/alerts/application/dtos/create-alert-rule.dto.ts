import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsUUID,
} from 'class-validator';
import { ConditionType } from '../../../../shared/domain/enums';

export class CreateAlertRuleDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  assetSymbol: string;

  @IsEnum(ConditionType)
  conditionType: ConditionType;

  @IsNumber()
  thresholdValue: number;
}
