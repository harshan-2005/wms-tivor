import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as crypto from 'crypto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: { id: true, username: true, fullName: true, role: true, isActive: true, createdAt: true },
    });
  }

  create(dto: CreateUserDto) {
    const passwordHash = crypto.createHash('sha256').update(dto.password).digest('hex');
    return this.prisma.user.create({
      data: { username: dto.username, passwordHash, fullName: dto.fullName, role: dto.role },
      select: { id: true, username: true, fullName: true, role: true },
    });
  }
}
