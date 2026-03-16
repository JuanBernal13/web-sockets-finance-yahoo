import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ConditionType } from '../../../../shared/domain/enums';

@Entity('alert_rules')
export class AlertRuleOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @Index()
  userId: string;

  @Column()
  @Index()
  assetSymbol: string;

  @Column({
    type: 'enum',
    enum: ConditionType,
  })
  conditionType: ConditionType;

  @Column('decimal', { precision: 18, scale: 8 })
  thresholdValue: number;

  @Column({ default: true })
  @Index()
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
