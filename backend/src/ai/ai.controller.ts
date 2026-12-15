import { ThrottlerGuard } from '@nestjs/throttler';
import {
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';

import { AiService } from './ai.service.js';
import { GenerateJobDto } from './dto/generate-job.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('ai')
@UseGuards(JwtAuthGuard, ThrottlerGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('draft-job')
  async generateJobDraft(@Body() dto: GenerateJobDto) {
    const draft = await this.aiService.generateJobDraft(
      dto.description,
    );

    return {
      message: 'Draf lowongan berhasil dibuat oleh AI.',
      data: draft,
    };
  }
}
