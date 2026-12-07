import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ClassroomResponse, EnrolledCourseSummary } from '../models/models';

export interface ProgressUpdatePayload {
  completed?: boolean;
  checkedSteps?: number[];
  notes?: string;
}

export interface ProgressUpdateResponse {
  lessonId: string;
  completed: boolean;
  checkedSteps: number[];
  notes: string;
  courseCompleted: boolean;
  completedLessons: number;
  totalLessons: number;
  progressPercent: number;
}

@Injectable({ providedIn: 'root' })
export class LearningService {
  private readonly http = inject(HttpClient);

  getMyCourses(): Observable<EnrolledCourseSummary[]> {
    return this.http.get<EnrolledCourseSummary[]>('/api/learning/my-courses');
  }

  getClassroom(slug: string): Observable<ClassroomResponse> {
    return this.http.get<ClassroomResponse>(`/api/learning/courses/${slug}`);
  }

  updateLessonProgress(
    lessonId: string,
    payload: ProgressUpdatePayload,
  ): Observable<ProgressUpdateResponse> {
    return this.http.patch<ProgressUpdateResponse>(
      `/api/learning/lessons/${lessonId}/progress`,
      payload,
    );
  }
}

