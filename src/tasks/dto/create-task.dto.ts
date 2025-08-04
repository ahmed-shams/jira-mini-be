import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { User } from '../../auth/user.entity';
import { Project } from 'src/projects/project.entity';

export class CreateTaskDto {
  @IsNotEmpty()
  title: string;

  @IsNotEmpty()
  desc: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  assignedTo?: User;

  @IsOptional()
  @IsString()
  project?: Project;
}
