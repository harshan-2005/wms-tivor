import { IsString, IsInt } from 'class-validator';
export class OpenPortDto {
  @IsString() bridgeName: string;
  @IsString() comPort: string;
  @IsInt() baudRate: number;
}
