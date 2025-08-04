import { DataSource, Repository } from 'typeorm';
import { Task } from './task.entity';
import { Injectable } from '@nestjs/common';
import { TaskStatus } from './task-status-enum';
import { CreateTaskDto } from './dto/create-task.dto';
import { GetTaskFilterDto } from './dto/get-task-filter.dto';
import { User } from '../auth/user.entity';

@Injectable()
export class TasksRepository extends Repository<Task> {
  constructor(private dataSource: DataSource) {
    super(Task, dataSource.createEntityManager());
  }

  async createTask(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    const { title, desc, category, assignedTo } = createTaskDto;
    const task: Task = this.create({
      title,
      desc,
      category,
      assignedTo,
      user,
      status: TaskStatus.OPEN,
    });

    await this.save(task);

    return task;
  }

  async getTasks(filterDto: GetTaskFilterDto, user: User): Promise<Task[]> {
    const { status, search } = filterDto;
    const query = this.createQueryBuilder('task');
    if (!user.isAdmin) {
      query.where({ user });
      query.orWhere({ assignedTo: user });
    }

    if (status) {
      query.andWhere('task.status = :status', { status });
    }

    if (search) {
      query.andWhere('(task.title ILIKE :search OR task.desc ILIKE :search)', {
        search: `%${search}%`,
      });
    }
    const tasks = await query
      .leftJoinAndSelect('task.user', 'user')
      .leftJoinAndSelect('task.assignedTo', 'assignedTo')
      .orderBy('task.createdAt', 'DESC')
      .getMany();
    return tasks;
  }
}
