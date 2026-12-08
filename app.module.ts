import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { BridgeModule } from './bridge/bridge.module';
import { MachineSettingsModule } from './machine-settings/machine-settings.module';
import { WeighingModule } from './weighing/weighing.module';
import { SerialModule } from './serial/serial.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    BridgeModule,
    MachineSettingsModule,
    WeighingModule,
    SerialModule,
    UsersModule,
  ],
})
export class AppModule {}
