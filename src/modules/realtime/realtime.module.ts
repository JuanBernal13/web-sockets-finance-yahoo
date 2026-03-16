import { Module } from '@nestjs/common';
import { AlertGateway } from './gateways/alert.gateway';
import { NOTIFICATION_SENDER } from '../notifications/domain/interfaces';

@Module({
  providers: [
    AlertGateway,
    {
      provide: NOTIFICATION_SENDER,
      useExisting: AlertGateway,
    },
  ],
  exports: [AlertGateway, NOTIFICATION_SENDER],
})
export class RealtimeModule {}
