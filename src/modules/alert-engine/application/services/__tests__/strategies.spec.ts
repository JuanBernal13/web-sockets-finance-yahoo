import { PriceAboveStrategy } from '../../strategies/price-above.strategy';
import { PriceBelowStrategy } from '../../strategies/price-below.strategy';
import { VolumeSpikeStrategy } from '../../strategies/volume-spike.strategy';
import { PercentageMoveAboveStrategy } from '../../strategies/percentage-move-above.strategy';
import { MarketEvent } from '../../../../market-data/domain/entities/market-event.entity';
import { AlertRule } from '../../../../alerts/domain/entities/alert-rule.entity';
import { ConditionType } from '../../../../../shared/domain/enums';

describe('Alert Condition Strategies', () => {
  const createEvent = (price: number, volume: number): MarketEvent => {
    const event = new MarketEvent();
    event.symbol = 'BTC';
    event.price = price;
    event.volume = volume;
    event.timestamp = new Date();
    event.source = 'test';
    return event;
  };

  const createRule = (
    conditionType: ConditionType,
    threshold: number,
  ): AlertRule => {
    const rule = new AlertRule();
    rule.id = 'rule-1';
    rule.userId = 'user-1';
    rule.assetSymbol = 'BTC';
    rule.conditionType = conditionType;
    rule.thresholdValue = threshold;
    rule.isActive = true;
    return rule;
  };

  describe('PriceAboveStrategy', () => {
    const strategy = new PriceAboveStrategy();

    it('should return true when price is above threshold', () => {
      const event = createEvent(50000, 100);
      const rule = createRule(ConditionType.PRICE_ABOVE, 45000);
      expect(strategy.evaluate(event, rule)).toBe(true);
    });

    it('should return false when price is below threshold', () => {
      const event = createEvent(40000, 100);
      const rule = createRule(ConditionType.PRICE_ABOVE, 45000);
      expect(strategy.evaluate(event, rule)).toBe(false);
    });

    it('should return false when price equals threshold', () => {
      const event = createEvent(45000, 100);
      const rule = createRule(ConditionType.PRICE_ABOVE, 45000);
      expect(strategy.evaluate(event, rule)).toBe(false);
    });
  });

  describe('PriceBelowStrategy', () => {
    const strategy = new PriceBelowStrategy();

    it('should return true when price is below threshold', () => {
      const event = createEvent(40000, 100);
      const rule = createRule(ConditionType.PRICE_BELOW, 45000);
      expect(strategy.evaluate(event, rule)).toBe(true);
    });

    it('should return false when price is above threshold', () => {
      const event = createEvent(50000, 100);
      const rule = createRule(ConditionType.PRICE_BELOW, 45000);
      expect(strategy.evaluate(event, rule)).toBe(false);
    });
  });

  describe('VolumeSpikeStrategy', () => {
    const strategy = new VolumeSpikeStrategy();

    it('should return true when volume exceeds threshold', () => {
      const event = createEvent(50000, 1000000);
      const rule = createRule(ConditionType.VOLUME_SPIKE_ABOVE, 500000);
      expect(strategy.evaluate(event, rule)).toBe(true);
    });

    it('should return false when volume is below threshold', () => {
      const event = createEvent(50000, 100);
      const rule = createRule(ConditionType.VOLUME_SPIKE_ABOVE, 500000);
      expect(strategy.evaluate(event, rule)).toBe(false);
    });
  });

  describe('PercentageMoveAboveStrategy', () => {
    const strategy = new PercentageMoveAboveStrategy();

    it('should return true when price exceeds threshold', () => {
      const event = createEvent(50000, 100);
      const rule = createRule(ConditionType.PERCENTAGE_MOVE_ABOVE, 45000);
      expect(strategy.evaluate(event, rule)).toBe(true);
    });

    it('should return false when price is below threshold', () => {
      const event = createEvent(40000, 100);
      const rule = createRule(ConditionType.PERCENTAGE_MOVE_ABOVE, 45000);
      expect(strategy.evaluate(event, rule)).toBe(false);
    });
  });
});
