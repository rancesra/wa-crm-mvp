import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(workspaceId: string) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const [contacts, opportunities, openTasks, appointmentsToday, remindersPending, pipelineRows] =
      await Promise.all([
        this.prisma.contact.count({ where: { workspaceId } }),
        this.prisma.opportunity.count({ where: { workspaceId } }),
        this.prisma.task.count({
          where: {
            workspaceId,
            status: 'OPEN',
          },
        }),
        this.prisma.appointment.count({
          where: {
            workspaceId,
            startAt: {
              gte: todayStart,
              lt: todayEnd,
            },
          },
        }),
        this.prisma.reminder.count({
          where: {
            workspaceId,
            status: 'PENDING',
          },
        }),
        this.prisma.opportunity.groupBy({
          by: ['stage'],
          where: { workspaceId },
          _count: { _all: true },
        }),
      ]);

    const pipelineByStage = pipelineRows.reduce<Record<string, number>>((acc, row) => {
      acc[row.stage] = row._count._all;
      return acc;
    }, {});

    return {
      contacts,
      opportunities,
      openTasks,
      appointmentsToday,
      remindersPending,
      pipelineByStage,
    };
  }
}
