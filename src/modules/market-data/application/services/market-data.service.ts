import { Injectable, Inject, Logger } from '@nestjs/common';
import {
  IEventPublisher,
  EVENT_PUBLISHER,
} from '../../../../shared/domain/interfaces';
import { REDIS_CHANNELS } from '../../../../shared/constants';
import { MarketEvent } from '../../domain/entities/market-event.entity';
import { IngestMarketEventDto } from '../dtos/ingest-market-event.dto';
import {
  IMarketDataProvider,
  MARKET_DATA_PROVIDER,
} from '../../domain/interfaces';

@Injectable()
export class MarketDataService {
  private readonly logger = new Logger(MarketDataService.name);

  constructor(
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: IEventPublisher,
    @Inject(MARKET_DATA_PROVIDER)
    private readonly marketDataProvider: IMarketDataProvider,
  ) {}

  async ingest(dto: IngestMarketEventDto): Promise<MarketEvent> {
    const event = new MarketEvent();
    event.symbol = dto.symbol.toUpperCase();
    event.price = dto.price;
    event.volume = dto.volume;
    event.timestamp = new Date();
    event.source = dto.source || 'api';

    await this.eventPublisher.publish(REDIS_CHANNELS.MARKET_EVENTS, {
      symbol: event.symbol,
      price: event.price,
      volume: event.volume,
      timestamp: event.timestamp.toISOString(),
      source: event.source,
    });

    this.logger.log(
      `Market event ingested: ${event.symbol} @ ${event.price}`,
    );

    return event;
  }

  async fetchFromYahoo(symbol: string): Promise<MarketEvent | null> {
    const event = await this.marketDataProvider.fetchQuote(
      symbol.toUpperCase(),
    );

    if (event) {
      await this.eventPublisher.publish(REDIS_CHANNELS.MARKET_EVENTS, {
        symbol: event.symbol,
        price: event.price,
        volume: event.volume,
        timestamp: event.timestamp.toISOString(),
        source: event.source,
      });

      this.logger.log(
        `Yahoo Finance event: ${event.symbol} @ $${event.price}`,
      );
    }

    return event;
  }
}
