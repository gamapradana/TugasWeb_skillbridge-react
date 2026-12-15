
import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { CreateJobDto } from './dto/create-job.dto.js';
import { UpdateJobDto } from './dto/update-job.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createJobDto: CreateJobDto, userId: number) {
    const isDuplicate = await this.prisma.job.findFirst({
      where: {
        posisi: {
          equals: createJobDto.posisi,
          mode: 'insensitive',
        },
        perusahaan: {
          equals: createJobDto.perusahaan,
          mode: 'insensitive',
        },
      },
    });

    if (isDuplicate) {
      throw new ConflictException(
        'Lowongan dari perusahaan tersebut sudah tersedia.',
      );
    }

    return this.prisma.job.create({
      data: {
        ...createJobDto,
        userId,
      },
    });
  }

  async findAll() {
    return this.prisma.job.findMany();
  }

  async findOne(id: number) {
    const job = await this.prisma.job.findUnique({
      where: { id },
    });

    if (!job) {
      throw new NotFoundException(
        `Lowongan dengan ID ${id} tidak ditemukan.`,
      );
    }

    return job;
  }

  async update(
    id: number,
    updateJobDto: UpdateJobDto,
    userId: number,
  ) {
    const job = await this.findOne(id);

    if (job.userId !== userId) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk mengubah lowongan ini.',
      );
    }

    return this.prisma.job.update({
      where: { id },
      data: updateJobDto,
    });
  }

  async remove(id: number, userId: number) {
    const job = await this.findOne(id);

    if (job.userId !== userId) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk menghapus lowongan ini.',
      );
    }

    await this.prisma.job.delete({
      where: { id },
    });

    return {
      message: 'Lowongan berhasil dihapus.',
    };
  }
}
