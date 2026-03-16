import { Injectable, Inject, Logger, OnModuleInit } from '@nestjs/common';
import {
  IEventSubscriber,
  EVENT_SUBSCRIBER,
  IEventPublisher,
  EVENT_PUBLISHER,
} from '../../../../shared/domain/interfaces';
import { REDIS_CHANNELS } from '../../../../shared/constants';
import { AlertRuleService } from '../../../alerts/application/services/alert-rule.service';
import { TriggeredAlertService } from '../../../alerts/application/services/triggered-alert.service';
import { StrategyRegistry } from './strategy-registry.service';
import { MarketEvent } from '../../../market-data/domain/entities/market-event.entity';

@Injectable()
export class AlertEvaluationService implements OnModuleInit {
  private readonly logger = new Logger(AlertEvaluationService.name);

  constructor(
    @Inject(EVENT_SUBSCRIBER)
    private readonly eventSubscriber: IEventSubscriber,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: IEventPublisher,
    private readonly alertRuleService: AlertRuleService,
    private readonly triggeredAlertService: TriggeredAlertService,
    private readonly strategyRegistry: StrategyRegistry,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.eventSubscriber.subscribe(
      REDIS_CHANNELS.MARKET_EVENTS,
      (message: string) => {
        this.handleMarketEvent(message).catch((err) => {
          this.logger.error(`Error processing market event: ${err.message}`);
        });
      },
    );
    this.logger.log('Alert evaluation service subscribed to market events');
  }

  async handleMarketEvent(message: string): Promise<void> {
    const eventData = JSON.parse(message);
    const event = new MarketEvent();
    event.symbol = eventData.symbol;
    event.price = Number(eventData.price);
    event.volume = Number(eventData.volume);
    event.timestamp = new Date(eventData.timestamp);
    event.source = eventData.source;

    const activeRules = await this.alertRuleService.findActiveBySymbol(
      event.symbol,
    );

    for (const rule of activeRules) {
      const strategy = this.strategyRegistry.getStrategy(rule.conditionType);
      if (!strategy) {
        this.logger.warn(
          `No strategy found for condition type: ${rule.conditionType}`,
        );
        continue;
      }

      const triggered = strategy.evaluate(event, rule);
      if (!triggered) {
        continue;
      }

      this.logger.log(
        `Alert triggered: rule=${rule.id}, symbol=${event.symbol}, price=${event.price}`,
      );

      const triggeredAlert = await this.triggeredAlertService.create(
        rule.id,
        rule.userId,
        event.symbol,
        event.price,
        event.timestamp,
      );

      await this.eventPublisher.publish(REDIS_CHANNELS.ALERTS_TRIGGERED, {
        id: triggeredAlert.id,
        alertRuleId: triggeredAlert.alertRuleId,
        userId: triggeredAlert.userId,
        symbol: triggeredAlert.symbol,
        triggerValue: triggeredAlert.triggerValue,
        conditionType: rule.conditionType,
        thresholdValue: rule.thresholdValue,
        eventTimestamp: triggeredAlert.eventTimestamp.toISOString(),
      });
    }
  }
}
