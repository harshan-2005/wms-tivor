import { IsString, IsEnum, IsInt, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType, Direction } from '@prisma/client';

export class CreateWeighingEntryDto {
  @ApiProperty({ example: 'TN01A067' })
  @IsString() vehicleNumber: string;

  @ApiProperty({ enum: TransactionType })
  @IsEnum(TransactionType) transactionType: TransactionType;

  @ApiProperty({ enum: Direction })
  @IsEnum(Direction) direction: Direction;

  @ApiPropertyOptional({ example: 'Raman Paper Mills' })
  @IsString() @IsOptional() vendorOrCustomer?: string;

  @ApiPropertyOptional()
  @IsString() @IsOptional() remarks?: string;

  @ApiProperty({ description: 'User ID of the operator (WMS-RK-001)' })
  @IsInt() userId: number;
}
