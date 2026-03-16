import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { MarketDataService } from '../../application/services/market-data.service';
import { YahooFinancePollingService } from '../../application/services/yahoo-finance-polling.service';
import { WatchlistService } from '../../application/services/watchlist.service';
import { IngestMarketEventDto } from '../../application/dtos/ingest-market-event.dto';
import { AddSymbolDto } from '../../application/dtos/add-symbol.dto';

@Controller('market-events')
export class MarketDataController {
  constructor(
    private readonly marketDataService: MarketDataService,
    private readonly yahooPollingService: YahooFinancePollingService,
    private readonly watchlistService: WatchlistService,
  ) {}

  @Post()
  ingest(@Body() dto: IngestMarketEventDto) {
    return this.marketDataService.ingest(dto);
  }

  @Get('yahoo/:symbol')
  fetchFromYahoo(@Param('symbol') symbol: string) {
    return this.marketDataService.fetchFromYahoo(symbol);
  }

  @Post('yahoo/poll/:symbol')
  pollSingle(@Param('symbol') symbol: string) {
    return this.yahooPollingService.pollSingle(symbol);
  }

  @Get('watchlist')
  getWatchlist() {
    return {
      symbols: this.watchlistService.getSymbols(),
      count: this.watchlistService.getCount(),
    };
  }

  @Post('watchlist')
  addToWatchlist(@Body() dto: AddSymbolDto) {
    return {
      symbols: this.watchlistService.addSymbol(dto.symbol),
      count: this.watchlistService.getCount(),
    };
  }

  @Delete('watchlist/:symbol')
  removeFromWatchlist(@Param('symbol') symbol: string) {
    return {
      symbols: this.watchlistService.removeSymbol(symbol),
      count: this.watchlistService.getCount(),
    };
  }

  @Post('yahoo/start')
  startPolling() {
    this.yahooPollingService.startPolling();
    return { status: 'polling_started' };
  }

  @Post('yahoo/stop')
  stopPolling() {
    this.yahooPollingService.stopPolling();
    return { status: 'polling_stopped' };
  }
}
