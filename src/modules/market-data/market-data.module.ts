import { Module } from '@nestjs/common';
import { MarketDataService } from './application/services/market-data.service';
import { YahooFinancePollingService } from './application/services/yahoo-finance-polling.service';
import { WatchlistService } from './application/services/watchlist.service';
import { MarketDataController } from './infrastructure/controllers/market-data.controller';
import { YahooFinanceProvider } from './infrastructure/providers/yahoo-finance.provider';
import { MARKET_DATA_PROVIDER } from './domain/interfaces';

@Module({
  controllers: [MarketDataController],
  providers: [
    MarketDataService,
    YahooFinancePollingService,
    WatchlistService,
    {
      provide: MARKET_DATA_PROVIDER,
      useClass: YahooFinanceProvider,
    },
  ],
  exports: [MarketDataService, WatchlistService],
})
export class MarketDataModule {}
