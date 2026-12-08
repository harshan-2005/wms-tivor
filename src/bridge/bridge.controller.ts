import { Controller, Get, Post, Patch, Param, Body, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BridgeService } from './bridge.service';
import { CreateBridgeDto } from './dto/create-bridge.dto';

@ApiTags('Bridge Master')
@Controller('bridges')
export class BridgeController {
  constructor(private readonly bridgeService: BridgeService) {}

  // WMS-BR-001: list all bridges for the weighment dropdown
  @Get()
  @ApiOperation({ summary: 'List all weighbridges (WMS-BR-002)' })
  findAll() {
    return this.bridgeService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Add a new bridge to the master (WMS-BR-001)' })
  create(@Body() dto: CreateBridgeDto) {
    return this.bridgeService.create(dto);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Enable or disable a bridge' })
  toggle(@Param('id', ParseIntPipe) id: number) {
    return this.bridgeService.toggle(id);
  }
}
