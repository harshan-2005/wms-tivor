import { IsString, IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({ example: 'operator1' })
  @IsString() @IsNotEmpty() username: string;

  @ApiProperty()
  @IsString() @IsNotEmpty() password: string;

  @ApiProperty({ example: 'Rajan Kumar' })
  @IsString() @IsNotEmpty() fullName: string;

  @ApiProperty({ enum: UserRole, default: UserRole.OPERATOR })
  @IsEnum(UserRole) role: UserRole;
}
