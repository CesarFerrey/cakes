import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Lesson } from '../catalog/entities/lesson.entity';
import { Product, ProductType } from '../catalog/entities/product.entity';
import { UpdateLessonProgressDto } from './dto/learning.dto';
import { Enrollment } from './entities/enrollment.entity';
import { LessonProgress } from './entities/lesson-progress.entity';

@Injectable()
export class LearningService {
  constructor(
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
    @InjectRepository(LessonProgress)
    private readonly progressRepo: Repository<LessonProgress>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async getMyCourses(userId: string) {
    const enrollments = await this.enrollmentRepo.find({
      where: { userId },
      relations: ['product', 'product.lessons'],
      order: { enrolledAt: 'DESC' },
    });

    const allLessonIds = enrollments.flatMap((e) =>
      (e.product?.lessons || []).map((l) => l.id),
    );
    const progresses = allLessonIds.length
      ? await this.progressRepo.find({
          where: { userId, lessonId: In(allLessonIds) },
        })
      : [];

    const progressMap = new Map(progresses.map((p) => [p.lessonId, p]));

    return enrollments.map((enrollment) => {
      const lessons = (enrollment.product?.lessons || []).sort(
        (a, b) => a.orderIndex - b.orderIndex,
      );
      const completedCount = lessons.filter(
        (l) => progressMap.get(l.id)?.completed,
      ).length;
      const totalLessons = lessons.length;
      const progressPercent = totalLessons
        ? Math.round((completedCount / totalLessons) * 100)
        : 0;

      return {
        enrollmentId: enrollment.id,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt,
        progressPercent,
        completedLessons: completedCount,
        totalLessons,
        course: enrollment.product,
      };
    });
  }

  async getClassroom(userId: string, slug: string) {
    const product = await this.productRepo.findOne({
      where: { slug, type: ProductType.COURSE },
      relations: ['lessons'],
    });
    if (!product) {
      throw new NotFoundException('Curso no encontrado');
    }

    const enrollment = await this.enrollmentRepo.findOne({
      where: { userId, productId: product.id },
    });
    if (!enrollment) {
      throw new ForbiddenException(
        'Debes comprar este curso para acceder al aula interactiva',
      );
    }

    const lessons = (product.lessons || []).sort(
      (a, b) => a.orderIndex - b.orderIndex,
    );
    const lessonIds = lessons.map((l) => l.id);
    const progresses = lessonIds.length
      ? await this.progressRepo.find({
          where: { userId, lessonId: In(lessonIds) },
        })
      : [];
    const progressMap = new Map(progresses.map((p) => [p.lessonId, p]));

    const recommendedSupplies = product.recommendedSupplySlugs?.length
      ? await this.productRepo.find({
          where: { slug: In(product.recommendedSupplySlugs), active: true },
        })
      : [];

    const enrichedLessons = lessons.map((lesson) => {
      const p = progressMap.get(lesson.id);
      return {
        ...lesson,
        progress: {
          completed: p?.completed || false,
          checkedSteps: p?.checkedSteps || [],
          notes: p?.notes || '',
          updatedAt: p?.updatedAt || null,
        },
      };
    });

    const completedLessons = enrichedLessons.filter(
      (l) => l.progress.completed,
    ).length;
    const progressPercent = enrichedLessons.length
      ? Math.round((completedLessons / enrichedLessons.length) * 100)
      : 0;

    return {
      enrollmentId: enrollment.id,
      enrolledAt: enrollment.enrolledAt,
      completedAt: enrollment.completedAt,
      progressPercent,
      completedLessons,
      totalLessons: enrichedLessons.length,
      course: {
        ...product,
        lessons: enrichedLessons,
        recommendedSupplies,
      },
    };
  }

  async updateLessonProgress(
    userId: string,
    lessonId: string,
    dto: UpdateLessonProgressDto,
  ) {
    const lesson = await this.lessonRepo.findOne({
      where: { id: lessonId },
      relations: ['product'],
    });
    if (!lesson) {
      throw new NotFoundException('Lección no encontrada');
    }

    const enrollment = await this.enrollmentRepo.findOne({
      where: { userId, productId: lesson.productId },
    });
    if (!enrollment) {
      throw new ForbiddenException('No estás inscrito en este curso');
    }

    let progress = await this.progressRepo.findOne({
      where: { userId, lessonId },
    });

    if (!progress) {
      progress = this.progressRepo.create({
        userId,
        lessonId,
        completed: dto.completed ?? false,
        checkedSteps: dto.checkedSteps ?? [],
        notes: dto.notes ?? '',
      });
    } else {
      if (dto.completed !== undefined) progress.completed = dto.completed;
      if (dto.checkedSteps !== undefined)
        progress.checkedSteps = dto.checkedSteps;
      if (dto.notes !== undefined) progress.notes = dto.notes;
    }

    await this.progressRepo.save(progress);

    // Check if all lessons are completed
    const courseLessons = await this.lessonRepo.find({
      where: { productId: lesson.productId },
    });
    const allProgress = await this.progressRepo.find({
      where: {
        userId,
        lessonId: In(courseLessons.map((l) => l.id)),
        completed: true,
      },
    });

    const isCompleted =
      courseLessons.length > 0 && allProgress.length >= courseLessons.length;
    if (isCompleted && !enrollment.completedAt) {
      enrollment.completedAt = new Date();
      await this.enrollmentRepo.save(enrollment);
    } else if (!isCompleted && enrollment.completedAt) {
      enrollment.completedAt = null;
      await this.enrollmentRepo.save(enrollment);
    }

    return {
      lessonId,
      completed: progress.completed,
      checkedSteps: progress.checkedSteps,
      notes: progress.notes,
      courseCompleted: isCompleted,
      completedLessons: allProgress.length,
      totalLessons: courseLessons.length,
      progressPercent: courseLessons.length
        ? Math.round((allProgress.length / courseLessons.length) * 100)
        : 0,
    };
  }
}

