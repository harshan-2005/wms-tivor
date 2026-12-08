import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SerialService } from './serial.service';
import { OpenPortDto } from './dto/open-port.dto';

@ApiTags('RS-232 Serial')
@Controller('serial')
export class SerialController {
  constructor(private readonly serialService: SerialService) {}

  // WMS-SC-005: Get Weight (also triggered by F1 key on frontend)
  @Get('weight/:bridgeName')
  @ApiOperation({ summary: 'Get current weight from a bridge (WMS-SC-005 / F1)' })
  getWeight(@Param('bridgeName') bridgeName: string) {
    return this.serialService.getWeight(bridgeName);
  }

  @Post('open')
  @ApiOperation({ summary: 'Open RS-232 port for a bridge (WMS-SC-001)' })
  openPort(@Body() dto: OpenPortDto) {
    return this.serialService.openPort(dto.bridgeName, dto.comPort, dto.baudRate);
  }
}
