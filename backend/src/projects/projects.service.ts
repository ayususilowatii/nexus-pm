import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { Role } from '../common/enums/role.enum';
import { ProjectStatus } from '../common/enums/project-status.enum';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    private readonly usersService: UsersService,
  ) {}

  async findAll(currentUser: User): Promise<Project[]> {
    const qb = this.projectRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.manager', 'manager')
      .leftJoinAndSelect('p.members', 'members')
      .loadRelationCountAndMap('p.taskCount', 'p.tasks')
      .orderBy('p.createdAt', 'DESC');

    if (currentUser.role === Role.DEVELOPER) {
      qb.where('manager.id = :uid OR members.id = :uid', {
        uid: currentUser.id,
      });
    }

    return qb.getMany();
  }

  async findById(id: string): Promise<Project> {
    const project = await this.projectRepo.findOne({
      where: { id },
      relations: ['manager', 'members', 'tasks', 'tasks.assignee'],
    });
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    return project;
  }

  async create(dto: CreateProjectDto, currentUser: User): Promise<Project> {
    const project = this.projectRepo.create({
      ...dto,
      manager: currentUser,
    });

    if (dto.managerId) {
      project.manager = await this.usersService.findById(dto.managerId);
    }

    if (dto.memberIds?.length) {
      project.members = await Promise.all(
        dto.memberIds.map((id) => this.usersService.findById(id)),
      );
    }

    return this.projectRepo.save(project);
  }

  async update(
    id: string,
    dto: UpdateProjectDto,
    currentUser: User,
  ): Promise<Project> {
    const project = await this.findById(id);
    this.assertManagerOrAdmin(project, currentUser);

    if (dto.managerId) {
      project.manager = await this.usersService.findById(dto.managerId);
    }
    if (dto.memberIds !== undefined) {
      project.members = await Promise.all(
        dto.memberIds.map((uid) => this.usersService.findById(uid)),
      );
    }

    const { managerId: _m, memberIds: _mm, ...rest } = dto;
    Object.assign(project, rest);
    return this.projectRepo.save(project);
  }

  async remove(id: string, currentUser: User): Promise<void> {
    const project = await this.findById(id);
    this.assertManagerOrAdmin(project, currentUser);
    await this.projectRepo.remove(project);
  }

  async getStats() {
    const total = await this.projectRepo.count();
    const byStatus = await this.projectRepo
      .createQueryBuilder('p')
      .select('p.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('p.status')
      .getRawMany();

    const completed = byStatus.find(
      (s) => s.status === ProjectStatus.COMPLETED,
    );
    const inProgress = byStatus.find(
      (s) => s.status === ProjectStatus.IN_PROGRESS,
    );

    return {
      total,
      byStatus,
      completedCount: Number(completed?.count ?? 0),
      inProgressCount: Number(inProgress?.count ?? 0),
    };
  }

  private assertManagerOrAdmin(project: Project, user: User) {
    const isAdmin = user.role === Role.ADMIN;
    const isManager = project.manager?.id === user.id;
    if (!isAdmin && !isManager) {
      throw new ForbiddenException('Only the project manager or an admin may modify this project');
    }
  }
}
