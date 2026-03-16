import {
  Injectable,
  Inject,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IEventPublisher,
  EVENT_PUBLISHER,
} from '../../../../shared/domain/interfaces';
import { REDIS_CHANNELS } from '../../../../shared/constants';
import {
  IMarketDataProvider,
  MARKET_DATA_PROVIDER,
} from '../../domain/interfaces';
import { WatchlistService } from './watchlist.service';
import { MarketEvent } from '../../domain/entities/market-event.entity';

@Injectable()
export class YahooFinancePollingService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(YahooFinancePollingService.name);
  private pollingInterval: ReturnType<typeof setInterval> | null = null;
  private readonly intervalMs: number;
  private isPolling = false;

  constructor(
    @Inject(MARKET_DATA_PROVIDER)
    private readonly marketDataProvider: IMarketDataProvider,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: IEventPublisher,
    private readonly watchlistService: WatchlistService,
    private readonly configService: ConfigService,
  ) {
    this.intervalMs = this.configService.get<number>(
      'YAHOO_POLLING_INTERVAL_MS',
      15000,
    );
  }

  async onModuleInit(): Promise<void> {
    const enabled = this.configService.get<string>(
      'YAHOO_FINANCE_ENABLED',
      'true',
    );
    if (enabled !== 'true') {
      this.logger.warn('Yahoo Finance polling is disabled');
      return;
    }

    this.logger.log(
      `Starting Yahoo Finance polling every ${this.intervalMs}ms`,
    );
    this.startPolling();
  }

  onModuleDestroy(): void {
    this.stopPolling();
  }

  startPolling(): void {
    if (this.pollingInterval) {
      return;
    }

    this.pollMarketData();

    this.pollingInterval = setInterval(() => {
      this.pollMarketData();
    }, this.intervalMs);

    this.logger.log('Yahoo Finance polling started');
  }

  stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      this.logger.log('Yahoo Finance polling stopped');
    }
  }

  private async pollMarketData(): Promise<void> {
    if (this.isPolling) {
      this.logger.debug('Skipping poll cycle, previous cycle still running');
      return;
    }

    this.isPolling = true;

    try {
      const symbols = this.watchlistService.getSymbols();
      if (symbols.length === 0) {
        this.logger.debug('No symbols in watchlist, skipping poll');
        return;
      }

      this.logger.debug(`Polling ${symbols.length} symbols from Yahoo Finance`);

      const events = await this.marketDataProvider.fetchQuotes(symbols);

      for (const event of events) {
        await this.publishMarketEvent(event);
      }

      this.logger.log(
        `Polled ${events.length}/${symbols.length} symbols successfully`,
      );
    } catch (error) {
      this.logger.error(
        `Error during market data polling: ${(error as Error).message}`,
      );
    } finally {
      this.isPolling = false;
    }
  }

  private async publishMarketEvent(event: MarketEvent): Promise<void> {
    const payload = {
      symbol: event.symbol,
      price: event.price,
      volume: event.volume,
      timestamp: event.timestamp.toISOString(),
      source: event.source,
    };

    await this.eventPublisher.publish(REDIS_CHANNELS.MARKET_EVENTS, payload);

    this.logger.debug(
      `Published Yahoo Finance event: ${event.symbol} @ $${event.price}`,
    );
  }

  async pollSingle(symbol: string): Promise<MarketEvent | null> {
    const event = await this.marketDataProvider.fetchQuote(symbol.toUpperCase());
    if (event) {
      await this.publishMarketEvent(event);
    }
    return event;
  }
}
