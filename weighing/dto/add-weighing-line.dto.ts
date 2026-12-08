import { IsString, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddWeighingLineDto {
  @ApiProperty({ example: 'Waste Paper' })
  @IsString() materialType: string;

  @ApiProperty({ example: 'OCC Boxes' })
  @IsString() materialName: string;

  @ApiProperty({ description: 'Bridge ID from bridge master (WMS-BR-002)' })
  @IsInt() bridgeId: number;
}
