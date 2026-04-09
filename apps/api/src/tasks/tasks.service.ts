import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(workspaceId: string) {
    return this.prisma.task.findMany({
      where: { workspaceId },
      orderBy: [
        { status: 'asc' },
        { dueAt: 'asc' },
        { createdAt: 'desc' },
      ],
      include: {
        contact: true,
        opportunity: true,
        appointment: true,
        assignedUser: true,
      },
    });
  }

  create(dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        workspaceId: dto.workspaceId,
        title: dto.title,
        description: dto.description,
        dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined,
        assignedUserId: dto.assignedUserId,
        contactId: dto.contactId,
        opportunityId: dto.opportunityId,
        appointmentId: dto.appointmentId,
      },
      include: {
        contact: true,
        opportunity: true,
        appointment: true,
        assignedUser: true,
      },
    });
  }

  async updateStatus(id: string, workspaceId: string, dto: UpdateTaskStatusDto) {
    const record = await this.prisma.task.findFirst({
      where: { id, workspaceId },
      select: { id: true },
    });

    if (!record) {
      throw new NotFoundException('Tarea no encontrada');
    }

    return this.prisma.task.update({
      where: { id },
      data: { status: dto.status },
      include: {
        contact: true,
        opportunity: true,
        appointment: true,
        assignedUser: true,
      },
    });
  }
}
