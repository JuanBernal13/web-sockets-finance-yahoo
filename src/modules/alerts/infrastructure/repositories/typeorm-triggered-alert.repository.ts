import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ITriggeredAlertRepository } from '../../domain/interfaces';
import { TriggeredAlert } from '../../domain/entities/triggered-alert.entity';
import { TriggeredAlertOrmEntity } from '../entities/triggered-alert.orm-entity';

@Injectable()
export class TypeOrmTriggeredAlertRepository
  implements ITriggeredAlertRepository
{
  constructor(
    @InjectRepository(TriggeredAlertOrmEntity)
    private readonly repository: Repository<TriggeredAlertOrmEntity>,
  ) {}

  async findById(id: string): Promise<TriggeredAlert | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<TriggeredAlert[]> {
    const entities = await this.repository.find({
      order: { createdAt: 'DESC' },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async findByUserId(userId: string): Promise<TriggeredAlert[]> {
    const entities = await this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async findByAlertRuleId(alertRuleId: string): Promise<TriggeredAlert[]> {
    const entities = await this.repository.find({
      where: { alertRuleId },
      order: { createdAt: 'DESC' },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async save(triggeredAlert: TriggeredAlert): Promise<TriggeredAlert> {
    const ormEntity = this.repository.create({
      id: triggeredAlert.id,
      alertRuleId: triggeredAlert.alertRuleId,
      userId: triggeredAlert.userId,
      symbol: triggeredAlert.symbol,
      triggerValue: triggeredAlert.triggerValue,
      eventTimestamp: triggeredAlert.eventTimestamp,
      deliveredAt: triggeredAlert.deliveredAt,
      status: triggeredAlert.status,
    });
    const saved = await this.repository.save(ormEntity);
    return this.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  private toDomain(entity: TriggeredAlertOrmEntity): TriggeredAlert {
    const alert = new TriggeredAlert();
    alert.id = entity.id;
    alert.alertRuleId = entity.alertRuleId;
    alert.userId = entity.userId;
    alert.symbol = entity.symbol;
    alert.triggerValue = Number(entity.triggerValue);
    alert.eventTimestamp = entity.eventTimestamp;
    alert.deliveredAt = entity.deliveredAt;
    alert.status = entity.status;
    alert.createdAt = entity.createdAt;
    return alert;
  }
}
