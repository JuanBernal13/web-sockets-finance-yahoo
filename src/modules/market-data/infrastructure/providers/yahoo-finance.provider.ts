import { Injectable, Logger } from '@nestjs/common';
import yahooFinance from 'yahoo-finance2';
import { IMarketDataProvider } from '../../domain/interfaces';
import { MarketEvent } from '../../domain/entities/market-event.entity';

@Injectable()
export class YahooFinanceProvider implements IMarketDataProvider {
  private readonly logger = new Logger(YahooFinanceProvider.name);

  async fetchQuote(symbol: string): Promise<MarketEvent | null> {
    try {
      const result = await yahooFinance.quote(symbol);
      const quote = result as Record<string, unknown>;

      const price = quote?.regularMarketPrice as number | undefined;
      if (!quote || !price) {
        this.logger.warn(`No quote data returned for symbol: ${symbol}`);
        return null;
      }

      const event = new MarketEvent();
      event.symbol = (quote.symbol as string) || symbol.toUpperCase();
      event.price = price;
      event.volume = (quote.regularMarketVolume as number) || 0;
      event.timestamp = new Date();
      event.source = 'yahoo-finance';

      return event;
    } catch (error) {
      this.logger.error(
        `Failed to fetch quote for ${symbol}: ${(error as Error).message}`,
      );
      return null;
    }
  }

  async fetchQuotes(symbols: string[]): Promise<MarketEvent[]> {
    const results: MarketEvent[] = [];

    const quotePromises = symbols.map(async (symbol) => {
      const event = await this.fetchQuote(symbol);
      if (event) {
        results.push(event);
      }
    });

    await Promise.allSettled(quotePromises);
    return results;
  }
}
