import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { AlertRuleService } from '../../application/services/alert-rule.service';
import { TriggeredAlertService } from '../../application/services/triggered-alert.service';
import { CreateAlertRuleDto } from '../../application/dtos/create-alert-rule.dto';
import { UpdateAlertRuleDto } from '../../application/dtos/update-alert-rule.dto';

@Controller('alerts')
export class AlertController {
  constructor(
    private readonly alertRuleService: AlertRuleService,
    private readonly triggeredAlertService: TriggeredAlertService,
  ) {}

  @Post()
  create(@Body() dto: CreateAlertRuleDto) {
    return this.alertRuleService.create(dto);
  }

  @Get()
  findAll(@Query('userId') userId?: string) {
    if (userId) {
      return this.alertRuleService.findByUserId(userId);
    }
    return this.alertRuleService.findAll();
  }

  @Get('triggered')
  findTriggered(@Query('userId') userId?: string) {
    if (userId) {
      return this.triggeredAlertService.findByUserId(userId);
    }
    return this.triggeredAlertService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.alertRuleService.findById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAlertRuleDto) {
    return this.alertRuleService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.alertRuleService.delete(id);
  }
}
