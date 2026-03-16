import { MarketEvent } from '../entities/market-event.entity';

export interface IMarketDataProvider {
  fetchQuote(symbol: string): Promise<MarketEvent | null>;
  fetchQuotes(symbols: string[]): Promise<MarketEvent[]>;
}

export const MARKET_DATA_PROVIDER = Symbol('MARKET_DATA_PROVIDER');
