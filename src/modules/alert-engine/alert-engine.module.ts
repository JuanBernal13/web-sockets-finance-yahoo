import { Module } from '@nestjs/common';
import { AlertsModule } from '../alerts/alerts.module';
import { AlertEvaluationService } from './application/services/alert-evaluation.service';
import { StrategyRegistry } from './application/services/strategy-registry.service';
import { PriceAboveStrategy } from './application/strategies/price-above.strategy';
import { PriceBelowStrategy } from './application/strategies/price-below.strategy';
import { PercentageMoveAboveStrategy } from './application/strategies/percentage-move-above.strategy';
import { VolumeSpikeStrategy } from './application/strategies/volume-spike.strategy';

@Module({
  imports: [AlertsModule],
  providers: [
    AlertEvaluationService,
    StrategyRegistry,
    PriceAboveStrategy,
    PriceBelowStrategy,
    PercentageMoveAboveStrategy,
    VolumeSpikeStrategy,
  ],
  exports: [AlertEvaluationService],
})
export class AlertEngineModule {}
