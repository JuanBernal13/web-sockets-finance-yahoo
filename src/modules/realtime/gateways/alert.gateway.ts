import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Inject, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { INotificationSender } from '../../notifications/domain/interfaces';
import {
  IEventSubscriber,
  EVENT_SUBSCRIBER,
} from '../../../shared/domain/interfaces';
import { REDIS_CHANNELS } from '../../../shared/constants';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/alerts',
})
export class AlertGateway
  implements
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
    INotificationSender
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AlertGateway.name);
  private readonly userSockets = new Map<string, Set<string>>();
  private readonly symbolSockets = new Map<string, Set<string>>();

  constructor(
    @Inject(EVENT_SUBSCRIBER)
    private readonly eventSubscriber: IEventSubscriber,
  ) {}

  async afterInit(): Promise<void> {
    await this.eventSubscriber.subscribe(
      REDIS_CHANNELS.MARKET_EVENTS,
      (message: string) => {
        this.handleMarketEventBroadcast(message);
      },
    );
    this.logger.log(
      'WebSocket gateway subscribed to market events for broadcasting',
    );
  }

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.removeClientFromAllRooms(client.id);
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(
    @MessageBody() data: { userId: string },
    @ConnectedSocket() client: Socket,
  ): void {
    const { userId } = data;
    if (!userId) {
      return;
    }

    const room = `user:${userId}`;
    client.join(room);

    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)!.add(client.id);

    this.logger.log(`Client ${client.id} subscribed to user room: ${room}`);
    client.emit('subscribed', { userId, room });
  }

  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(
    @MessageBody() data: { userId: string },
    @ConnectedSocket() client: Socket,
  ): void {
    const { userId } = data;
    if (!userId) {
      return;
    }

    const room = `user:${userId}`;
    client.leave(room);

    const sockets = this.userSockets.get(userId);
    if (sockets) {
      sockets.delete(client.id);
      if (sockets.size === 0) {
        this.userSockets.delete(userId);
      }
    }

    this.logger.log(`Client ${client.id} unsubscribed from room: ${room}`);
  }

  @SubscribeMessage('subscribe:symbol')
  handleSubscribeSymbol(
    @MessageBody() data: { symbol: string },
    @ConnectedSocket() client: Socket,
  ): void {
    const { symbol } = data;
    if (!symbol) {
      return;
    }

    const normalizedSymbol = symbol.toUpperCase();
    const room = `symbol:${normalizedSymbol}`;
    client.join(room);

    if (!this.symbolSockets.has(normalizedSymbol)) {
      this.symbolSockets.set(normalizedSymbol, new Set());
    }
    this.symbolSockets.get(normalizedSymbol)!.add(client.id);

    this.logger.log(`Client ${client.id} subscribed to symbol room: ${room}`);
    client.emit('subscribed:symbol', { symbol: normalizedSymbol, room });
  }

  @SubscribeMessage('unsubscribe:symbol')
  handleUnsubscribeSymbol(
    @MessageBody() data: { symbol: string },
    @ConnectedSocket() client: Socket,
  ): void {
    const { symbol } = data;
    if (!symbol) {
      return;
    }

    const normalizedSymbol = symbol.toUpperCase();
    const room = `symbol:${normalizedSymbol}`;
    client.leave(room);

    const sockets = this.symbolSockets.get(normalizedSymbol);
    if (sockets) {
      sockets.delete(client.id);
      if (sockets.size === 0) {
        this.symbolSockets.delete(normalizedSymbol);
      }
    }

    this.logger.log(
      `Client ${client.id} unsubscribed from symbol room: ${room}`,
    );
  }

  sendToUser(userId: string, payload: unknown): void {
    const room = `user:${userId}`;
    this.server.to(room).emit('alert', payload);
    this.logger.debug(`Alert sent to room: ${room}`);
  }

  sendToSymbol(symbol: string, payload: unknown): void {
    const room = `symbol:${symbol.toUpperCase()}`;
    this.server.to(room).emit('market:update', payload);
  }

  broadcastMarketData(payload: unknown): void {
    this.server.emit('market:data', payload);
  }

  getConnectedUsersCount(): number {
    return this.userSockets.size;
  }

  getSubscribedSymbolsCount(): number {
    return this.symbolSockets.size;
  }

  private handleMarketEventBroadcast(message: string): void {
    try {
      const eventData = JSON.parse(message);
      const symbol = eventData.symbol as string;

      this.sendToSymbol(symbol, {
        type: 'MARKET_UPDATE',
        data: eventData,
        timestamp: new Date().toISOString(),
      });

      this.broadcastMarketData({
        type: 'MARKET_DATA',
        data: eventData,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(
        `Error broadcasting market event: ${(error as Error).message}`,
      );
    }
  }

  private removeClientFromAllRooms(clientId: string): void {
    for (const [userId, sockets] of this.userSockets.entries()) {
      sockets.delete(clientId);
      if (sockets.size === 0) {
        this.userSockets.delete(userId);
      }
    }

    for (const [symbol, sockets] of this.symbolSockets.entries()) {
      sockets.delete(clientId);
      if (sockets.size === 0) {
        this.symbolSockets.delete(symbol);
      }
    }
  }
}
