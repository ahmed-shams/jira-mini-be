import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TaskStatus } from './task-status-enum';
import { CreateTaskDto } from './dto/create-task.dto';
import { GetTaskFilterDto } from './dto/get-task-filter.dto';
import { TasksRepository } from './tasks.repository';
import { Task } from './task.entity';
import { User } from '../auth/user.entity';
import { GetUser } from '../auth/get-user.decorator';
import { UsersRepository } from '../auth/users.repository';
import * as fs from 'fs';
import * as csvParser from 'csv-parser';

@Injectable()
export class TasksService {
  constructor(
    private taskRepository: TasksRepository,
    private usersRepository: UsersRepository,
  ) {}

  createTask(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    const task = this.taskRepository.createTask(createTaskDto, user);
    return task;
  }
  async getTaskById(id: string, user: User): Promise<Task> {
    const found = await this.taskRepository.findOneBy({ id, user });
    if (!found) {
      throw new NotFoundException(`Task with ID: ${id} is not found!!`);
    }
    return found;
  }
  getTasks(filterDto: GetTaskFilterDto, user: User): Promise<Task[]> {
    return this.taskRepository.getTasks(filterDto, user);
  }

  async deleteTaskById(id: string, user: User): Promise<void> {
    const result = await this.taskRepository.delete({ id, user });
    if (result.affected === 0) {
      throw new NotFoundException(`Task with ID: ${id} is not found to delete`);
    }
  }
  async updateTaskStatus(
    id: string,
    status: TaskStatus,
    @GetUser() user: User,
  ): Promise<Task> {
    const updatedTask = await this.getTaskById(id, user);
    updatedTask.status = status;
    await this.taskRepository.save(updatedTask);
    return updatedTask;
  }

  async importTasksFromCSV(filePath: string, user: User): Promise<any> {
    const tasks: Partial<Task>[] = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(
          csvParser({
            mapHeaders: ({ header }) => header.replace(/"/g, '').trim(),
          }),
        )
        .on('data', async (row) => {
          console.log('ROW', row);
          const task: Partial<Task> = {
            title: row.title.replace(/"/g, '').trim(),
            desc: row.desc.replace(/"/g, '').trim(),
            category: row.category?.replace(/"/g, '').trim() || '',
            status: TaskStatus.OPEN,
            user,
          };

          tasks.push(task);
        })
        .on('end', async () => {
          await this.taskRepository.save(tasks);
          fs.unlinkSync(filePath); // delete file after processing
          resolve({ message: `${tasks.length} tasks imported.` });
        })
        .on('error', (err) => {
          reject(
            new BadRequestException({
              message: 'Failed to parse CSV',
              details: err,
            }),
          );
        });
    });
  }
}
