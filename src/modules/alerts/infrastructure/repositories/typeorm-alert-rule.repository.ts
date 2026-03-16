import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IAlertRuleRepository } from '../../domain/interfaces';
import { AlertRule } from '../../domain/entities/alert-rule.entity';
import { AlertRuleOrmEntity } from '../entities/alert-rule.orm-entity';

@Injectable()
export class TypeOrmAlertRuleRepository implements IAlertRuleRepository {
  constructor(
    @InjectRepository(AlertRuleOrmEntity)
    private readonly repository: Repository<AlertRuleOrmEntity>,
  ) {}

  async findById(id: string): Promise<AlertRule | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<AlertRule[]> {
    const entities = await this.repository.find();
    return entities.map((e) => this.toDomain(e));
  }

  async findByUserId(userId: string): Promise<AlertRule[]> {
    const entities = await this.repository.find({ where: { userId } });
    return entities.map((e) => this.toDomain(e));
  }

  async findActiveBySymbol(symbol: string): Promise<AlertRule[]> {
    const entities = await this.repository.find({
      where: { assetSymbol: symbol, isActive: true },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async findAllActive(): Promise<AlertRule[]> {
    const entities = await this.repository.find({
      where: { isActive: true },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async save(alertRule: AlertRule): Promise<AlertRule> {
    const ormEntity = this.repository.create({
      id: alertRule.id,
      userId: alertRule.userId,
      assetSymbol: alertRule.assetSymbol,
      conditionType: alertRule.conditionType,
      thresholdValue: alertRule.thresholdValue,
      isActive: alertRule.isActive,
    });
    const saved = await this.repository.save(ormEntity);
    return this.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  private toDomain(entity: AlertRuleOrmEntity): AlertRule {
    const rule = new AlertRule();
    rule.id = entity.id;
    rule.userId = entity.userId;
    rule.assetSymbol = entity.assetSymbol;
    rule.conditionType = entity.conditionType;
    rule.thresholdValue = Number(entity.thresholdValue);
    rule.isActive = entity.isActive;
    rule.createdAt = entity.createdAt;
    rule.updatedAt = entity.updatedAt;
    return rule;
  }
}
