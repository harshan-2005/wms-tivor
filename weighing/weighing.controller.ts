import { Controller, Get, Post, Patch, Param, Body, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { WeighingService } from './weighing.service';
import { CreateWeighingEntryDto } from './dto/create-weighing-entry.dto';
import { AddWeighingLineDto } from './dto/add-weighing-line.dto';
import { UpdateWeightsDto } from './dto/update-weights.dto';

@ApiTags('Weighing Entry')
@Controller('weighing')
export class WeighingController {
  constructor(private readonly weighingService: WeighingService) {}

  // WMS-WE-007: Entry list — Bill No, Vehicle No, Transaction Type, Date
  @Get()
  @ApiOperation({ summary: 'List weighing entries with search (WMS-WE-007)' })
  @ApiQuery({ name: 'vehicleNumber', required: false })
  @ApiQuery({ name: 'transactionType', required: false })
  findAll(
    @Query('vehicleNumber') vehicleNumber?: string,
    @Query('transactionType') transactionType?: string,
  ) {
    return this.weighingService.findAll({ vehicleNumber, transactionType });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one weighing entry with all lines' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.weighingService.findOne(id);
  }

  // WMS-WE-001, WE-002: Create a new weighing entry for a vehicle
  @Post()
  @ApiOperation({ summary: 'Create weighing entry (WMS-WE-001, WE-002, RK-001)' })
  create(@Body() dto: CreateWeighingEntryDto) {
    return this.weighingService.create(dto);
  }

  // WMS-WE-004, WE-006 (F2 Add Item): Add a material line to an entry
  @Post(':id/lines')
  @ApiOperation({ summary: 'Add material line to entry (F2 — WMS-WE-004)' })
  addLine(
    @Param('id', ParseIntPipe) entryId: number,
    @Body() dto: AddWeighingLineDto,
  ) {
    return this.weighingService.addLine(entryId, dto);
  }

  // WMS-WE-003, WE-005, WE-008: Capture Gross or Tare weight for a line
  // Empty and Load are separate steps. Stored exactly as captured (WE-008).
  @Patch(':id/lines/:lineId/weights')
  @ApiOperation({ summary: 'Capture gross or tare weight (WMS-WE-003, WE-008)' })
  updateWeights(
    @Param('id', ParseIntPipe) entryId: number,
    @Param('lineId', ParseIntPipe) lineId: number,
    @Body() dto: UpdateWeightsDto,
  ) {
    return this.weighingService.updateWeights(entryId, lineId, dto);
  }

  // WMS-WE-002: Attach e-way bill number (F3 on frontend)
  @Patch(':id/eway-bill')
  @ApiOperation({ summary: 'Update E-way bill number (F3 — WMS-WE-002)' })
  updateEwayBill(
    @Param('id', ParseIntPipe) id: number,
    @Body('eWayBillNo') eWayBillNo: string,
  ) {
    return this.weighingService.updateEwayBill(id, eWayBillNo);
  }

  // RK-002: Attach camera image path to an entry
  @Patch(':id/camera-image')
  @ApiOperation({ summary: 'Attach camera image to record (WMS-RK-002)' })
  attachImage(
    @Param('id', ParseIntPipe) id: number,
    @Body('imagePath') imagePath: string,
  ) {
    return this.weighingService.attachImage(id, imagePath);
  }
}
