import { Injectable } from '@nestjs/common';
import { BusinessMode, UserRole, VerticalCode } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { BootstrapWorkspaceDto } from './onboarding.dto';

@Injectable()
export class OnboardingService {
  constructor(private readonly prisma: PrismaService) {}

  getKits() {
    return [
      {
        code: 'SALES',
        name: 'Ventas',
        businessMode: 'SALES',
        features: this.buildFeatures(VerticalCode.SALES, BusinessMode.SALES),
        defaults: {
          services: [],
          resources: [],
        },
      },
      {
        code: 'BARBERSHOP',
        name: 'Barberia',
        businessMode: 'MIXED',
        features: this.buildFeatures(VerticalCode.BARBERSHOP, BusinessMode.MIXED),
        defaults: {
          services: ['Corte clasico', 'Barba premium'],
          resources: ['Barbero 1'],
        },
      },
      {
        code: 'CLINIC_BASIC',
        name: 'Clinica basica',
        businessMode: 'APPOINTMENTS',
        features: this.buildFeatures(VerticalCode.CLINIC_BASIC, BusinessMode.APPOINTMENTS),
        defaults: {
          services: ['Consulta general'],
          resources: ['Doctor 1'],
        },
      },
    ];
  }

  async bootstrapWorkspace(dto: BootstrapWorkspaceDto) {
    const owner = await this.prisma.user.upsert({
      where: { email: dto.ownerEmail },
      update: { fullName: dto.ownerName },
      create: {
        email: dto.ownerEmail,
        fullName: dto.ownerName,
      },
    });

    const features = this.buildFeatures(dto.verticalCode, dto.businessMode);

    const workspace = await this.prisma.workspace.create({
      data: {
        name: dto.workspaceName,
        businessMode: dto.businessMode,
        verticalCode: dto.verticalCode,
        features,
        profile: {
          create: {
            teamSize: dto.teamSize,
            needsPipeline: dto.businessMode !== BusinessMode.APPOINTMENTS,
            needsCalendar: dto.businessMode !== BusinessMode.SALES,
            questionnaire: {
              ownerEmail: dto.ownerEmail,
              verticalCode: dto.verticalCode,
              businessMode: dto.businessMode,
            },
          },
        },
        memberships: {
          create: {
            userId: owner.id,
            role: UserRole.OWNER,
          },
        },
      },
    });

    await this.seedVerticalDefaults(workspace.id, dto.verticalCode);

    return {
      workspaceId: workspace.id,
      ownerId: owner.id,
      features,
      nextRoutes: {
        dashboard: '/dashboard',
        contacts: '/contacts',
        pipeline: '/pipeline',
        agenda: '/agenda',
      },
    };
  }

  private buildFeatures(vertical: VerticalCode, mode: BusinessMode) {
    return {
      overlay: true,
      contact360: true,
      pipeline: mode !== BusinessMode.APPOINTMENTS,
      tasks: true,
      agenda: mode !== BusinessMode.SALES,
      reminders: mode !== BusinessMode.SALES || vertical === VerticalCode.SALES,
      dashboard: true,
      vertical,
      mode,
    };
  }

  private async seedVerticalDefaults(workspaceId: string, vertical: VerticalCode) {
    if (vertical === VerticalCode.BARBERSHOP) {
      const corte = await this.prisma.service.create({
        data: {
          workspaceId,
          name: 'Corte clasico',
          durationMin: 45,
          price: 18,
        },
      });

      const barba = await this.prisma.service.create({
        data: {
          workspaceId,
          name: 'Barba premium',
          durationMin: 30,
          price: 12,
        },
      });

      const resource = await this.prisma.resource.create({
        data: {
          workspaceId,
          name: 'Barbero 1',
          specialty: 'Corte y barba',
        },
      });

      await this.prisma.resourceService.createMany({
        data: [
          { workspaceId, resourceId: resource.id, serviceId: corte.id },
          { workspaceId, resourceId: resource.id, serviceId: barba.id },
        ],
      });

      return;
    }

    if (vertical === VerticalCode.CLINIC_BASIC) {
      const consulta = await this.prisma.service.create({
        data: {
          workspaceId,
          name: 'Consulta general',
          durationMin: 30,
          price: 25,
        },
      });

      const doctor = await this.prisma.resource.create({
        data: {
          workspaceId,
          name: 'Doctor 1',
          specialty: 'Medicina general',
        },
      });

      await this.prisma.resourceService.create({
        data: {
          workspaceId,
          resourceId: doctor.id,
          serviceId: consulta.id,
        },
      });
    }
  }
}
