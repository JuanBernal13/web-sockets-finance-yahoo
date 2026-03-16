import { StrategyRegistry } from '../strategy-registry.service';
import { PriceAboveStrategy } from '../../strategies/price-above.strategy';
import { PriceBelowStrategy } from '../../strategies/price-below.strategy';
import { PercentageMoveAboveStrategy } from '../../strategies/percentage-move-above.strategy';
import { VolumeSpikeStrategy } from '../../strategies/volume-spike.strategy';
import { ConditionType } from '../../../../../shared/domain/enums';

describe('StrategyRegistry', () => {
  let registry: StrategyRegistry;

  beforeEach(() => {
    registry = new StrategyRegistry(
      new PriceAboveStrategy(),
      new PriceBelowStrategy(),
      new PercentageMoveAboveStrategy(),
      new VolumeSpikeStrategy(),
    );
  });

  it('should return PriceAboveStrategy for PRICE_ABOVE', () => {
    const strategy = registry.getStrategy(ConditionType.PRICE_ABOVE);
    expect(strategy).toBeInstanceOf(PriceAboveStrategy);
  });

  it('should return PriceBelowStrategy for PRICE_BELOW', () => {
    const strategy = registry.getStrategy(ConditionType.PRICE_BELOW);
    expect(strategy).toBeInstanceOf(PriceBelowStrategy);
  });

  it('should return PercentageMoveAboveStrategy for PERCENTAGE_MOVE_ABOVE', () => {
    const strategy = registry.getStrategy(ConditionType.PERCENTAGE_MOVE_ABOVE);
    expect(strategy).toBeInstanceOf(PercentageMoveAboveStrategy);
  });

  it('should return VolumeSpikeStrategy for VOLUME_SPIKE_ABOVE', () => {
    const strategy = registry.getStrategy(ConditionType.VOLUME_SPIKE_ABOVE);
    expect(strategy).toBeInstanceOf(VolumeSpikeStrategy);
  });

  it('should return undefined for unknown condition type', () => {
    const strategy = registry.getStrategy('UNKNOWN' as ConditionType);
    expect(strategy).toBeUndefined();
  });
});
