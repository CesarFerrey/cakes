import { IsArray, IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateLessonProgressDto {
  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  checkedSteps?: number[];

  @IsOptional()
  @IsString()
  notes?: string;
}

