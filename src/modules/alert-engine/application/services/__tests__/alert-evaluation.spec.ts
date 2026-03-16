import { AlertEvaluationService } from '../alert-evaluation.service';
import { StrategyRegistry } from '../strategy-registry.service';
import { PriceAboveStrategy } from '../../strategies/price-above.strategy';
import { PriceBelowStrategy } from '../../strategies/price-below.strategy';
import { PercentageMoveAboveStrategy } from '../../strategies/percentage-move-above.strategy';
import { VolumeSpikeStrategy } from '../../strategies/volume-spike.strategy';
import { ConditionType } from '../../../../../shared/domain/enums';

describe('AlertEvaluationService', () => {
  let service: AlertEvaluationService;
  let mockSubscriber: { subscribe: jest.Mock; unsubscribe: jest.Mock };
  let mockPublisher: { publish: jest.Mock };
  let mockAlertRuleService: { findActiveBySymbol: jest.Mock };
  let mockTriggeredAlertService: { create: jest.Mock };
  let strategyRegistry: StrategyRegistry;

  beforeEach(() => {
    mockSubscriber = {
      subscribe: jest.fn(),
      unsubscribe: jest.fn(),
    };

    mockPublisher = {
      publish: jest.fn(),
    };

    mockAlertRuleService = {
      findActiveBySymbol: jest.fn(),
    };

    mockTriggeredAlertService = {
      create: jest.fn().mockResolvedValue({
        id: 'triggered-1',
        alertRuleId: 'rule-1',
        userId: 'user-1',
        symbol: 'BTC',
        triggerValue: 50000,
        eventTimestamp: new Date(),
        deliveredAt: null,
        status: 'PENDING',
      }),
    };

    strategyRegistry = new StrategyRegistry(
      new PriceAboveStrategy(),
      new PriceBelowStrategy(),
      new PercentageMoveAboveStrategy(),
      new VolumeSpikeStrategy(),
    );

    service = new AlertEvaluationService(
      mockSubscriber as any,
      mockPublisher as any,
      mockAlertRuleService as any,
      mockTriggeredAlertService as any,
      strategyRegistry,
    );
  });

  it('should evaluate and trigger matching rules', async () => {
    mockAlertRuleService.findActiveBySymbol.mockResolvedValue([
      {
        id: 'rule-1',
        userId: 'user-1',
        assetSymbol: 'BTC',
        conditionType: ConditionType.PRICE_ABOVE,
        thresholdValue: 45000,
        isActive: true,
      },
    ]);

    const message = JSON.stringify({
      symbol: 'BTC',
      price: 50000,
      volume: 100,
      timestamp: new Date().toISOString(),
      source: 'test',
    });

    await service.handleMarketEvent(message);

    expect(mockAlertRuleService.findActiveBySymbol).toHaveBeenCalledWith('BTC');
    expect(mockTriggeredAlertService.create).toHaveBeenCalled();
    expect(mockPublisher.publish).toHaveBeenCalled();
  });

  it('should not trigger when condition is not met', async () => {
    mockAlertRuleService.findActiveBySymbol.mockResolvedValue([
      {
        id: 'rule-1',
        userId: 'user-1',
        assetSymbol: 'BTC',
        conditionType: ConditionType.PRICE_ABOVE,
        thresholdValue: 60000,
        isActive: true,
      },
    ]);

    const message = JSON.stringify({
      symbol: 'BTC',
      price: 50000,
      volume: 100,
      timestamp: new Date().toISOString(),
      source: 'test',
    });

    await service.handleMarketEvent(message);

    expect(mockTriggeredAlertService.create).not.toHaveBeenCalled();
    expect(mockPublisher.publish).not.toHaveBeenCalled();
  });

  it('should handle no active rules gracefully', async () => {
    mockAlertRuleService.findActiveBySymbol.mockResolvedValue([]);

    const message = JSON.stringify({
      symbol: 'ETH',
      price: 3000,
      volume: 50,
      timestamp: new Date().toISOString(),
      source: 'test',
    });

    await service.handleMarketEvent(message);

    expect(mockTriggeredAlertService.create).not.toHaveBeenCalled();
  });
});
