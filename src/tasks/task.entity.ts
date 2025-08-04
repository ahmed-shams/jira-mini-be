import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { TaskStatus } from './task-status-enum';
import { User } from '../auth/user.entity';
import { Project } from 'src/projects/project.entity';
import { IsOptional } from 'class-validator';

@Entity()
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  desc: string;

  @Column()
  status: TaskStatus;

  @Column()
  @IsOptional()
  category: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.tasks, { eager: true })
  user: User;

  @ManyToOne(() => User, { eager: true, nullable: true })
  assignedTo: User;

  @ManyToOne(() => Project, (project) => project.tasks, {
    cascade: true,
    eager: true,
    nullable: true,
  })
  project: Project;
}
