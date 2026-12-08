import { Module } from '@nestjs/common';
import { MachineSettingsController } from './machine-settings.controller';
import { MachineSettingsService } from './machine-settings.service';

@Module({ controllers: [MachineSettingsController], providers: [MachineSettingsService] })
export class MachineSettingsModule {}
