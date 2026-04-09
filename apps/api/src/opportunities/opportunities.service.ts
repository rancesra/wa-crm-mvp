import { Injectable, NotFoundException } from '@nestjs/common';
import { OpportunityStage } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { UpdateOpportunityStageDto } from './dto/update-stage.dto';

@Injectable()
export class OpportunitiesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(workspaceId: string) {
    return this.prisma.opportunity.findMany({
      where: { workspaceId },
      orderBy: { updatedAt: 'desc' },
      include: {
        contact: true,
        assignedUser: true,
      },
    });
  }

  create(dto: CreateOpportunityDto) {
    return this.prisma.opportunity.create({
      data: {
        workspaceId: dto.workspaceId,
        contactId: dto.contactId,
        title: dto.title,
        amount: dto.amount,
        assignedUserId: dto.assignedUserId,
        stage: dto.stage || OpportunityStage.NEW,
      },
      include: {
        contact: true,
        assignedUser: true,
      },
    });
  }

  async updateStage(id: string, workspaceId: string, dto: UpdateOpportunityStageDto) {
    const record = await this.prisma.opportunity.findFirst({
      where: { id, workspaceId },
      select: { id: true },
    });

    if (!record) {
      throw new NotFoundException('Oportunidad no encontrada');
    }

    return this.prisma.opportunity.update({
      where: { id },
      data: { stage: dto.stage },
      include: {
        contact: true,
        assignedUser: true,
      },
    });
  }
}
