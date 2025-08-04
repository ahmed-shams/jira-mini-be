import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TaskStatus } from './task-status-enum';
import { TasksRepository } from './tasks.repository';
import { TasksService } from './tasks.service';
import { UsersRepository } from '../auth/users.repository';

const mockTasksRepository = () => ({
  getTasks: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
});

const mockUsersRepo = {
  // mock methods as needed, e.g. findOne, save, etc.
};

const mockUser = {
  username: 'Ariel',
  id: 'someId',
  password: 'somePassword',
  isAdmin: false,
  tasks: [],
};

const mockTasks = [
  {
    id: '1',
    title: 'Test task',
    desc: 'Test description',
    status: TaskStatus.OPEN,
    category: 'AWS',
    createdAt: new Date(),
    assignedTo: mockUser,
    user: mockUser,
  },
];

describe('TasksService', () => {
  let tasksService: TasksService;
  let tasksRepository: jest.Mocked<TasksRepository>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: TasksRepository, useValue: mockTasksRepository },
        { provide: UsersRepository, useValue: mockUsersRepo },
      ],
    }).compile();

    tasksService = module.get(TasksService);
    tasksRepository = module.get(TasksRepository);
  });

  describe('getTasks', () => {
    it('calls TasksRepository.getTasks and returns the result', async () => {
      tasksRepository.getTasks.mockResolvedValue(mockTasks);
      const result = await tasksService.getTasks(null, mockUser);
      expect(result).toEqual(mockTasks);
    });
  });

  describe('getTaskById', () => {
    it('calls TasksRepository.findOne and returns the result', async () => {
      const mockTask = {
        title: 'Test title',
        description: 'Test desc',
        id: 'someId',
        status: TaskStatus.OPEN,
      };

      tasksRepository.findOne.mockResolvedValue(mockTask[0]);
      const result = await tasksService.getTaskById('someId', mockUser);
      expect(result).toEqual(mockTask);
    });

    it('calls TasksRepository.findOne and handles an error', async () => {
      tasksRepository.findOne.mockResolvedValue(null);
      expect(tasksService.getTaskById('someId', mockUser)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
