import { Controller, Get, Put, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MachineSettingsService } from './machine-settings.service';
import { UpdateMachineSettingsDto } from './dto/update-machine-settings.dto';

@ApiTags('Machine Settings')
@Controller('machine-settings')
export class MachineSettingsController {
  constructor(private readonly service: MachineSettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all machine settings' })
  findAll() { return this.service.findAll(); }

  @Get('com-ports')
  @ApiOperation({ summary: 'List available COM ports on this machine (WMS-SC-003)' })
  getComPorts() { return this.service.listComPorts(); }

  @Get('baud-rates')
  @ApiOperation({ summary: 'List standard baud rates (WMS-SC-003)' })
  getBaudRates() {
    // Standard baud rates as per WMS-SC-003
    return { baudRates: [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200] };
  }

  @Put(':machineName')
  @ApiOperation({ summary: 'Update COM port and serial settings for a machine (WMS-SC-002, SC-004)' })
  update(
    @Param('machineName') machineName: string,
    @Body() dto: UpdateMachineSettingsDto,
  ) {
    return this.service.update(machineName, dto);
  }
}
