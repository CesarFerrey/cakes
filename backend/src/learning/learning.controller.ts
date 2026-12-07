import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateLessonProgressDto } from './dto/learning.dto';
import { LearningService } from './learning.service';

@UseGuards(JwtAuthGuard)
@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Get('my-courses')
  getMyCourses(@Request() req: { user: { id: string } }) {
    return this.learningService.getMyCourses(req.user.id);
  }

  @Get('courses/:slug')
  getClassroom(
    @Request() req: { user: { id: string } },
    @Param('slug') slug: string,
  ) {
    return this.learningService.getClassroom(req.user.id, slug);
  }

  @Patch('lessons/:lessonId/progress')
  updateLessonProgress(
    @Request() req: { user: { id: string } },
    @Param('lessonId') lessonId: string,
    @Body() dto: UpdateLessonProgressDto,
  ) {
    return this.learningService.updateLessonProgress(
      req.user.id,
      lessonId,
      dto,
    );
  }
}

