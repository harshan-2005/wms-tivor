import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateWeighingEntryDto } from './dto/create-weighing-entry.dto';
import { AddWeighingLineDto } from './dto/add-weighing-line.dto';
import { UpdateWeightsDto } from './dto/update-weights.dto';

@Injectable()
export class WeighingService {
  constructor(private prisma: PrismaService) {}

  // WMS-WE-007: Search list
  findAll(filters: { vehicleNumber?: string; transactionType?: string }) {
    return this.prisma.weighingEntry.findMany({
      where: {
        vehicleNumber: filters.vehicleNumber
          ? { contains: filters.vehicleNumber, mode: 'insensitive' }
          : undefined,
        transactionType: filters.transactionType as any ?? undefined,
      },
      select: {
        id: true,
        billNumber: true,
        vehicleNumber: true,
        transactionType: true,
        direction: true,
        createdAt: true,
        user: { select: { fullName: true } },
        _count: { select: { weighingLines: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: number) {
    return this.prisma.weighingEntry.findUnique({
      where: { id },
      include: {
        weighingLines: { include: { bridge: true }, orderBy: { serialNo: 'asc' } },
        user: { select: { fullName: true, username: true } },
      },
    });
  }

  // WMS-WE-001, WE-002, RK-001: Create entry — records user + timestamp
  create(dto: CreateWeighingEntryDto) {
    return this.prisma.weighingEntry.create({
      data: {
        vehicleNumber:    dto.vehicleNumber,
        transactionType:  dto.transactionType,
        direction:        dto.direction,
        vendorOrCustomer: dto.vendorOrCustomer,
        remarks:          dto.remarks,
        userId:           dto.userId,
      },
    });
  }

  // WMS-WE-004: Add material line (2–10 per entry)
  async addLine(entryId: number, dto: AddWeighingLineDto) {
    const entry = await this.prisma.weighingEntry.findUnique({
      where: { id: entryId },
      include: { _count: { select: { weighingLines: true } } },
    });
    if (!entry) throw new NotFoundException(`Entry ${entryId} not found`);

    // BR-01: max 10 materials per vehicle
    if (entry._count.weighingLines >= 10) {
      throw new BadRequestException('A vehicle cannot have more than 10 materials (BR-01)');
    }

    const nextSno = entry._count.weighingLines + 1;

    return this.prisma.weighingLine.create({
      data: {
        serialNo:       nextSno,
        weighingEntryId: entryId,
        materialType:   dto.materialType,
        materialName:   dto.materialName,
        bridgeId:       dto.bridgeId,
        // grossWeight and tareWeight captured separately (WE-003)
      },
    });
  }

  // WMS-WE-003, WE-005, WE-008:
  // Capture gross or tare. Stored exactly as captured — no calculation (pending P-06).
  async updateWeights(entryId: number, lineId: number, dto: UpdateWeightsDto) {
    const line = await this.prisma.weighingLine.findFirst({
      where: { id: lineId, weighingEntryId: entryId },
    });
    if (!line) throw new NotFoundException(`Line ${lineId} not found on entry ${entryId}`);

    return this.prisma.weighingLine.update({
      where: { id: lineId },
      data: {
        grossWeight: dto.grossWeight ?? line.grossWeight,
        tareWeight:  dto.tareWeight  ?? line.tareWeight,
        // materialWeight NOT calculated — pending P-06
      },
    });
  }

  updateEwayBill(id: number, eWayBillNo: string) {
    return this.prisma.weighingEntry.update({
      where: { id },
      data: { eWayBillNo },
    });
  }

  // RK-002: Attach camera image
  attachImage(id: number, cameraImagePath: string) {
    return this.prisma.weighingEntry.update({
      where: { id },
      data: { cameraImagePath },
    });
  }
}
