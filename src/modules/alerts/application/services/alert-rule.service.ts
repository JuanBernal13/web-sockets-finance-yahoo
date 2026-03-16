import { Injectable, Inject } from '@nestjs/common';
import {
  IAlertRuleRepository,
  ALERT_RULE_REPOSITORY,
} from '../../domain/interfaces';
import { AlertRule } from '../../domain/entities/alert-rule.entity';
import { CreateAlertRuleDto } from '../dtos/create-alert-rule.dto';
import { UpdateAlertRuleDto } from '../dtos/update-alert-rule.dto';
import { EntityNotFoundException } from '../../../../shared/exceptions';

@Injectable()
export class AlertRuleService {
  constructor(
    @Inject(ALERT_RULE_REPOSITORY)
    private readonly alertRuleRepository: IAlertRuleRepository,
  ) {}

  async create(dto: CreateAlertRuleDto): Promise<AlertRule> {
    const rule = new AlertRule();
    rule.userId = dto.userId;
    rule.assetSymbol = dto.assetSymbol.toUpperCase();
    rule.conditionType = dto.conditionType;
    rule.thresholdValue = dto.thresholdValue;
    rule.isActive = true;
    return this.alertRuleRepository.save(rule);
  }

  async findById(id: string): Promise<AlertRule> {
    const rule = await this.alertRuleRepository.findById(id);
    if (!rule) {
      throw new EntityNotFoundException('AlertRule', id);
    }
    return rule;
  }

  async findAll(): Promise<AlertRule[]> {
    return this.alertRuleRepository.findAll();
  }

  async findByUserId(userId: string): Promise<AlertRule[]> {
    return this.alertRuleRepository.findByUserId(userId);
  }

  async update(id: string, dto: UpdateAlertRuleDto): Promise<AlertRule> {
    const rule = await this.findById(id);

    if (dto.assetSymbol !== undefined) {
      rule.assetSymbol = dto.assetSymbol.toUpperCase();
    }
    if (dto.conditionType !== undefined) {
      rule.conditionType = dto.conditionType;
    }
    if (dto.thresholdValue !== undefined) {
      rule.thresholdValue = dto.thresholdValue;
    }
    if (dto.isActive !== undefined) {
      rule.isActive = dto.isActive;
    }

    return this.alertRuleRepository.save(rule);
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    return this.alertRuleRepository.delete(id);
  }

  async findActiveBySymbol(symbol: string): Promise<AlertRule[]> {
    return this.alertRuleRepository.findActiveBySymbol(symbol.toUpperCase());
  }
}
