import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WatchlistService {
  private readonly logger = new Logger(WatchlistService.name);
  private readonly symbols = new Set<string>();

  constructor() {
    const defaultSymbols = [
      'AAPL',
      'GOOGL',
      'MSFT',
      'AMZN',
      'TSLA',
      'BTC-USD',
      'ETH-USD',
    ];
    defaultSymbols.forEach((s) => this.symbols.add(s));
    this.logger.log(
      `Watchlist initialized with symbols: ${defaultSymbols.join(', ')}`,
    );
  }

  addSymbol(symbol: string): string[] {
    this.symbols.add(symbol.toUpperCase());
    this.logger.log(`Symbol added to watchlist: ${symbol.toUpperCase()}`);
    return this.getSymbols();
  }

  removeSymbol(symbol: string): string[] {
    this.symbols.delete(symbol.toUpperCase());
    this.logger.log(`Symbol removed from watchlist: ${symbol.toUpperCase()}`);
    return this.getSymbols();
  }

  getSymbols(): string[] {
    return Array.from(this.symbols);
  }

  hasSymbol(symbol: string): boolean {
    return this.symbols.has(symbol.toUpperCase());
  }

  getCount(): number {
    return this.symbols.size;
  }
}
