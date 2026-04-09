import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { CreateNoteDto } from './dto/create-note.dto';

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(workspaceId: string) {
    return this.prisma.contact.findMany({
      where: { workspaceId },
      orderBy: { updatedAt: 'desc' },
      include: {
        owner: true,
        _count: {
          select: {
            notes: true,
            opportunities: true,
            appointments: true,
            tasks: true,
          },
        },
      },
    });
  }

  async findOne(id: string, workspaceId: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, workspaceId },
      include: {
        owner: true,
        notes: {
          orderBy: { createdAt: 'desc' },
          include: { createdBy: true },
        },
        opportunities: {
          orderBy: { updatedAt: 'desc' },
        },
        appointments: {
          orderBy: { startAt: 'desc' },
          include: {
            service: true,
            resource: true,
            reminders: true,
          },
        },
        tasks: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!contact) {
      throw new NotFoundException('Contacto no encontrado');
    }

    return contact;
  }

  create(dto: CreateContactDto) {
    return this.prisma.contact.create({
      data: {
        workspaceId: dto.workspaceId,
        fullName: dto.fullName,
        phone: dto.phone,
        email: dto.email,
        source: dto.source,
        ownerId: dto.ownerId,
        lifecycleStage: 'lead',
      },
    });
  }

  async addNote(contactId: string, dto: CreateNoteDto) {
    await this.ensureContact(contactId, dto.workspaceId);

    return this.prisma.contactNote.create({
      data: {
        workspaceId: dto.workspaceId,
        contactId,
        body: dto.body,
        createdById: dto.createdById,
      },
    });
  }

  private async ensureContact(contactId: string, workspaceId: string) {
    const exists = await this.prisma.contact.findFirst({
      where: { id: contactId, workspaceId },
      select: { id: true },
    });

    if (!exists) {
      throw new NotFoundException('Contacto no encontrado');
    }
  }
}
