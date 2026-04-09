import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AppointmentStatus, ReminderStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(workspaceId: string) {
    return this.prisma.appointment.findMany({
      where: { workspaceId },
      orderBy: { startAt: 'asc' },
      include: {
        contact: true,
        service: true,
        resource: true,
        reminders: true,
      },
    });
  }

  async getLookups(workspaceId: string) {
    const [contacts, services, resources] = await Promise.all([
      this.prisma.contact.findMany({
        where: { workspaceId },
        orderBy: { fullName: 'asc' },
      }),
      this.prisma.service.findMany({
        where: { workspaceId, active: true },
        orderBy: { name: 'asc' },
      }),
      this.prisma.resource.findMany({
        where: { workspaceId, active: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    return { contacts, services, resources };
  }

  async create(dto: CreateAppointmentDto) {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    if (endAt <= startAt) {
      throw new BadRequestException('La hora de fin debe ser mayor a la hora de inicio');
    }

    const conflict = await this.prisma.appointment.findFirst({
      where: {
        workspaceId: dto.workspaceId,
        resourceId: dto.resourceId,
        status: {
          in: [
            AppointmentStatus.TENTATIVE,
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.RESCHEDULED,
          ],
        },
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
      select: { id: true },
    });

    if (conflict) {
      throw new BadRequestException('El recurso ya tiene una cita en ese horario');
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        workspaceId: dto.workspaceId,
        contactId: dto.contactId,
        serviceId: dto.serviceId,
        resourceId: dto.resourceId,
        startAt,
        endAt,
        createdByUserId: dto.createdByUserId,
        status: dto.status || AppointmentStatus.CONFIRMED,
      },
      include: {
        contact: true,
        service: true,
        resource: true,
        reminders: true,
      },
    });

    const reminderTime = new Date(startAt.getTime() - 1000 * 60 * 60 * 12);

    if (reminderTime > new Date()) {
      await this.prisma.reminder.create({
        data: {
          workspaceId: dto.workspaceId,
          appointmentId: appointment.id,
          channel: 'WHATSAPP',
          body: `Recordatorio de cita para ${appointment.contact.fullName}`,
          scheduledAt: reminderTime,
          status: ReminderStatus.PENDING,
        },
      });
    }

    return this.prisma.appointment.findUnique({
      where: { id: appointment.id },
      include: {
        contact: true,
        service: true,
        resource: true,
        reminders: true,
      },
    });
  }

  async updateStatus(id: string, workspaceId: string, dto: UpdateAppointmentStatusDto) {
    const record = await this.prisma.appointment.findFirst({
      where: { id, workspaceId },
      select: { id: true },
    });

    if (!record) {
      throw new NotFoundException('Cita no encontrada');
    }

    return this.prisma.appointment.update({
      where: { id },
      data: { status: dto.status },
      include: {
        contact: true,
        service: true,
        resource: true,
        reminders: true,
      },
    });
  }
}
