import {
  IsString,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { ConditionType } from '../../../../shared/domain/enums';

export class UpdateAlertRuleDto {
  @IsString()
  @IsOptional()
  assetSymbol?: string;

  @IsEnum(ConditionType)
  @IsOptional()
  conditionType?: ConditionType;

  @IsNumber()
  @IsOptional()
  thresholdValue?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
