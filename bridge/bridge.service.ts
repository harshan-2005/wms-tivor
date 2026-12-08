import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateBridgeDto } from './dto/create-bridge.dto';

@Injectable()
export class BridgeService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.bridge.findMany({
      where: { isActive: true },
      orderBy: { id: 'asc' },
    });
  }

  create(dto: CreateBridgeDto) {
    return this.prisma.bridge.create({ data: dto });
  }

  async toggle(id: number) {
    const bridge = await this.prisma.bridge.findUnique({ where: { id } });
    if (!bridge) throw new NotFoundException(`Bridge ${id} not found`);
    return this.prisma.bridge.update({
      where: { id },
      data: { isActive: !bridge.isActive },
    });
  }
}
