import { IsNumber, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

// WMS-WE-008: Store Gross and Tare exactly as captured from RS-232
export class UpdateWeightsDto {
  @ApiPropertyOptional({ description: 'Gross weight (loaded vehicle)' })
  @IsNumber() @IsOptional() grossWeight?: number;

  @ApiPropertyOptional({ description: 'Tare weight (empty vehicle)' })
  @IsNumber() @IsOptional() tareWeight?: number;

  // materialWeight NOT here — pending P-06
}
