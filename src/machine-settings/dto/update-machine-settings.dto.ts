import { IsString, IsInt, IsOptional, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

// WMS-SC-004: No defaults — all fields optional (pending P-03)
export class UpdateMachineSettingsDto {
  @ApiPropertyOptional({ example: 'COM3' })
  @IsString() @IsOptional() w1ComPort?: string;

  @ApiPropertyOptional({ example: 9600 })
  @IsInt() @IsOptional() w1BaudRate?: number;

  @ApiPropertyOptional() @IsInt() @IsOptional() w1DataBits?: number;
  @ApiPropertyOptional() @IsString() @IsOptional() w1Parity?: string;
  @ApiPropertyOptional() @IsNumber() @IsOptional() w1StopBits?: number;
  @ApiPropertyOptional() @IsString() @IsOptional() w1OutputFormat?: string;

  @ApiPropertyOptional({ example: 'COM4' })
  @IsString() @IsOptional() w2ComPort?: string;

  @ApiPropertyOptional({ example: 9600 })
  @IsInt() @IsOptional() w2BaudRate?: number;

  @ApiPropertyOptional() @IsInt() @IsOptional() w2DataBits?: number;
  @ApiPropertyOptional() @IsString() @IsOptional() w2Parity?: string;
  @ApiPropertyOptional() @IsNumber() @IsOptional() w2StopBits?: number;
  @ApiPropertyOptional() @IsString() @IsOptional() w2OutputFormat?: string;

  // Camera settings (RK-002)
  @ApiPropertyOptional() @IsString() @IsOptional() camera1Address?: string;
  @ApiPropertyOptional() @IsInt() @IsOptional() camera1Port?: number;
  @ApiPropertyOptional() @IsString() @IsOptional() camera2Address?: string;
  @ApiPropertyOptional() @IsInt() @IsOptional() camera2Port?: number;
}
