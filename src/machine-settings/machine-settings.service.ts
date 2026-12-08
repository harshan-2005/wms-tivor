import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { UpdateMachineSettingsDto } from './dto/update-machine-settings.dto';

@Injectable()
export class MachineSettingsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.machineSettings.findMany();
  }

  async listComPorts(): Promise<{ ports: string[] }> {
    // The serial module will expose available ports
    // Returns a list for the settings dropdown (WMS-SC-003)
    try {
      const { SerialPort } = await import('serialport');
      const ports = await SerialPort.list();
      return { ports: ports.map(p => p.path) };
    } catch {
      return { ports: [] };
    }
  }

  update(machineName: string, dto: UpdateMachineSettingsDto) {
    return this.prisma.machineSettings.upsert({
      where: { machineName },
      update: dto,
      create: { machineName, ...dto },
    });
  }
}
