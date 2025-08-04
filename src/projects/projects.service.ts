import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from 'src/auth/user.entity';
import { UsersRepository } from 'src/auth/users.repository';
import { ProjectsRepository } from 'src/projects/projects.repository';
import { CreateProjectDto } from './dto/create-project.dto';
import { Project } from './project.entity';

@Injectable()
export class ProjectsService {
  constructor(
    private usersRepository: UsersRepository,
    private projectsRepository: ProjectsRepository,
  ) {}

  createProject(
    createProjectDto: CreateProjectDto,
    user: User,
  ): Promise<Project> {
    const task = this.projectsRepository.createProject(createProjectDto, user);
    return task;
  }

  async getProjectById(id: string, user: User): Promise<Project> {
    const found = await this.projectsRepository.findOneBy({
      id,
    });
    if (!found) {
      throw new NotFoundException(`Task with ID: ${id} is not found!!`);
    }
    return found;
  }
}
