import { Injectable } from '@nestjs/common';
import { ConditionType } from '../../../../shared/domain/enums';
import { IAlertConditionStrategy } from '../../domain/interfaces';
import { PriceAboveStrategy } from '../strategies/price-above.strategy';
import { PriceBelowStrategy } from '../strategies/price-below.strategy';
import { PercentageMoveAboveStrategy } from '../strategies/percentage-move-above.strategy';
import { VolumeSpikeStrategy } from '../strategies/volume-spike.strategy';

@Injectable()
export class StrategyRegistry {
  private readonly strategies = new Map<ConditionType, IAlertConditionStrategy>();

  constructor(
    private readonly priceAbove: PriceAboveStrategy,
    private readonly priceBelow: PriceBelowStrategy,
    private readonly percentageMoveAbove: PercentageMoveAboveStrategy,
    private readonly volumeSpike: VolumeSpikeStrategy,
  ) {
    this.strategies.set(ConditionType.PRICE_ABOVE, this.priceAbove);
    this.strategies.set(ConditionType.PRICE_BELOW, this.priceBelow);
    this.strategies.set(ConditionType.PERCENTAGE_MOVE_ABOVE, this.percentageMoveAbove);
    this.strategies.set(ConditionType.VOLUME_SPIKE_ABOVE, this.volumeSpike);
  }

  getStrategy(conditionType: ConditionType): IAlertConditionStrategy | undefined {
    return this.strategies.get(conditionType);
  }
}
