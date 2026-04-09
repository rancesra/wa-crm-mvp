import {
  AppointmentStatus,
  BusinessMode,
  OpportunityStage,
  PrismaClient,
  ReminderStatus,
  UserRole,
  VerticalCode,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const owner = await prisma.user.upsert({
    where: { email: 'owner@demo.com' },
    update: { fullName: 'Owner Demo' },
    create: {
      email: 'owner@demo.com',
      fullName: 'Owner Demo',
    },
  });

  const existingWorkspace = await prisma.workspace.findFirst({
    where: { name: 'Demo Barber CRM' },
  });

  if (existingWorkspace) {
    console.log('Seed already applied');
    return;
  }

  const workspace = await prisma.workspace.create({
    data: {
      name: 'Demo Barber CRM',
      businessMode: BusinessMode.MIXED,
      verticalCode: VerticalCode.BARBERSHOP,
      features: {
        pipeline: true,
        agenda: true,
        reminders: true,
        dashboard: true,
        overlay: true,
      },
      profile: {
        create: {
          teamSize: 3,
          needsPipeline: true,
          needsCalendar: true,
          questionnaire: {
            vertical: 'BARBERSHOP',
            businessMode: 'MIXED',
            goals: ['ventas', 'citas'],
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

  const haircut = await prisma.service.create({
    data: {
      workspaceId: workspace.id,
      name: 'Corte clasico',
      durationMin: 45,
      price: 18,
    },
  });

  const beard = await prisma.service.create({
    data: {
      workspaceId: workspace.id,
      name: 'Barba premium',
      durationMin: 30,
      price: 12,
    },
  });

  const barber = await prisma.resource.create({
    data: {
      workspaceId: workspace.id,
      name: 'Andres',
      specialty: 'Fade y barba',
      services: {
        create: [
          { workspaceId: workspace.id, serviceId: haircut.id },
          { workspaceId: workspace.id, serviceId: beard.id },
        ],
      },
    },
  });

  const contact = await prisma.contact.create({
    data: {
      workspaceId: workspace.id,
      fullName: 'Juan Perez',
      phone: '+573001112233',
      email: 'juan@example.com',
      source: 'WhatsApp',
      lifecycleStage: 'lead',
      ownerId: owner.id,
      notes: {
        create: {
          workspaceId: workspace.id,
          body: 'Cliente interesado en combo corte + barba.',
          createdById: owner.id,
        },
      },
    },
  });

  const opportunity = await prisma.opportunity.create({
    data: {
      workspaceId: workspace.id,
      contactId: contact.id,
      assignedUserId: owner.id,
      title: 'Combo premium',
      amount: 30,
      stage: OpportunityStage.QUALIFIED,
      expectedCloseDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
    },
  });

  await prisma.task.createMany({
    data: [
      {
        workspaceId: workspace.id,
        title: 'Hacer seguimiento por WhatsApp',
        description: 'Enviar confirmacion y upsell de producto.',
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 4),
        assignedUserId: owner.id,
        contactId: contact.id,
        opportunityId: opportunity.id,
      },
      {
        workspaceId: workspace.id,
        title: 'Llamar cliente nuevo',
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
        assignedUserId: owner.id,
      },
    ],
  });

  const startAt = new Date(Date.now() + 1000 * 60 * 60 * 24);
  const endAt = new Date(startAt.getTime() + 1000 * 60 * 45);

  const appointment = await prisma.appointment.create({
    data: {
      workspaceId: workspace.id,
      contactId: contact.id,
      serviceId: haircut.id,
      resourceId: barber.id,
      status: AppointmentStatus.CONFIRMED,
      startAt,
      endAt,
      createdByUserId: owner.id,
    },
  });

  await prisma.reminder.create({
    data: {
      workspaceId: workspace.id,
      appointmentId: appointment.id,
      channel: 'WHATSAPP',
      body: 'Hola Juan, te recordamos tu cita de manana a las 10:00 AM.',
      scheduledAt: new Date(startAt.getTime() - 1000 * 60 * 60 * 12),
      status: ReminderStatus.PENDING,
    },
  });

  console.log(`Seed ready. Workspace ID: ${workspace.id}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
