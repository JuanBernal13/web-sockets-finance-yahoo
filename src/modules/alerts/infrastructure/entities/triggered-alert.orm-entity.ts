import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { AlertStatus } from '../../../../shared/domain/enums';

@Entity('triggered_alerts')
export class TriggeredAlertOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @Index()
  alertRuleId: string;

  @Column('uuid')
  @Index()
  userId: string;

  @Column()
  symbol: string;

  @Column('decimal', { precision: 18, scale: 8 })
  triggerValue: number;

  @Column({ type: 'timestamptz' })
  eventTimestamp: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deliveredAt: Date | null;

  @Column({
    type: 'enum',
    enum: AlertStatus,
    default: AlertStatus.PENDING,
  })
  status: AlertStatus;

  @CreateDateColumn()
  createdAt: Date;
}
