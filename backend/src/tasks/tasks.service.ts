import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { Role } from '../common/enums/role.enum';
import { TaskStatus } from '../common/enums/task-status.enum';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
    private readonly projectsService: ProjectsService,
    private readonly usersService: UsersService,
  ) {}

  async findByProject(projectId: string): Promise<Task[]> {
    return this.taskRepo.find({
      where: { project: { id: projectId } },
      relations: ['assignee', 'reporter'],
      order: { position: 'ASC', createdAt: 'ASC' },
    });
  }

  async findAll(): Promise<Task[]> {
    return this.taskRepo.find({
      relations: ['project', 'assignee', 'reporter'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Task> {
    const task = await this.taskRepo.findOne({
      where: { id },
      relations: ['project', 'assignee', 'reporter'],
    });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async create(dto: CreateTaskDto, currentUser: User): Promise<Task> {
    const project = await this.projectsService.findById(dto.projectId);

    const task = this.taskRepo.create({
      ...dto,
      project,
      reporter: currentUser,
    });

    if (dto.assigneeId) {
      task.assignee = await this.usersService.findById(dto.assigneeId);
    }

    return this.taskRepo.save(task);
  }

  async update(id: string, dto: UpdateTaskDto, currentUser: User): Promise<Task> {
    const task = await this.findById(id);
    this.assertCanModify(task, currentUser);

    if (dto.assigneeId !== undefined) {
      task.assignee = dto.assigneeId
        ? await this.usersService.findById(dto.assigneeId)
        : null;
    }

    const { assigneeId: _a, projectId: _p, ...rest } = dto;
    Object.assign(task, rest);
    return this.taskRepo.save(task);
  }

  async remove(id: string, currentUser: User): Promise<void> {
    const task = await this.findById(id);
    this.assertCanModify(task, currentUser);
    await this.taskRepo.remove(task);
  }

  async getStats() {
    const total = await this.taskRepo.count();
    const byStatus = await this.taskRepo
      .createQueryBuilder('t')
      .select('t.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('t.status')
      .getRawMany();

    const done = byStatus.find((s) => s.status === TaskStatus.DONE);
    const inProgress = byStatus.find((s) => s.status === TaskStatus.IN_PROGRESS);

    return {
      total,
      byStatus,
      doneCount: Number(done?.count ?? 0),
      inProgressCount: Number(inProgress?.count ?? 0),
    };
  }

  private assertCanModify(task: Task, user: User) {
    const isPrivileged = user.role === Role.ADMIN || user.role === Role.MANAGER;
    const isAssignee = task.assignee?.id === user.id;
    const isReporter = task.reporter?.id === user.id;
    if (!isPrivileged && !isAssignee && !isReporter) {
      throw new ForbiddenException('You do not have permission to modify this task');
    }
  }
}
