import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBridgeDto {
  @ApiProperty({ example: 'Weighment One' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
