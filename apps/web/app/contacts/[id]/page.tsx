'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPost } from '../../../lib/api';
import { getWorkspaceId } from '../../../lib/workspace';
import { SectionCard } from '../../../components/section-card';

type ContactDetail = {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  source?: string;
  notes: Array<{ id: string; body: string; createdAt: string }>;
  opportunities: Array<{ id: string; title: string; stage: string; amount?: number | null }>;
  tasks: Array<{ id: string; title: string; status: string; dueAt?: string | null }>;
  appointments: Array<{
    id: string;
    status: string;
    startAt: string;
    service: { name: string };
    resource: { name: string };
  }>;
};

export default function ContactDetailPage({ params }: { params: { id: string } }) {
  const workspaceId = useMemo(() => getWorkspaceId(), []);
  const [contact, setContact] = useState<ContactDetail | null>(null);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');

  async function loadContact() {
    if (!workspaceId) return;

    try {
      const data = await apiGet<ContactDetail>(
        `/contacts/${params.id}?workspaceId=${workspaceId}`,
      );
      setContact(data);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo cargar el contacto');
    }
  }

  useEffect(() => {
    loadContact();
  }, [workspaceId, params.id]);

  async function handleAddNote(event: React.FormEvent) {
    event.preventDefault();
    if (!workspaceId || !note.trim()) return;

    try {
      await apiPost(`/contacts/${params.id}/notes`, {
        workspaceId,
        body: note,
      });
      setNote('');
      await loadContact();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo guardar la nota');
    }
  }

  if (!workspaceId) {
    return (
      <div className="card">
        <p className="text-slate-300">No hay workspace activo. Ve a onboarding primero.</p>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="space-y-4">
        <Link href="/contacts" className="text-sm text-emerald-300">
          ← Volver a contactos
        </Link>
        <div className="card text-slate-300">{message || 'Cargando contacto...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href="/contacts" className="text-sm text-emerald-300">
            ← Volver a contactos
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-white">{contact.fullName}</h1>
          <p className="mt-2 text-sm text-slate-400">
            {contact.phone} {contact.email ? `· ${contact.email}` : ''}
          </p>
        </div>
        <span className="badge">{contact.source || 'Sin origen'}</span>
      </div>

      {message ? <div className="card text-sm text-slate-300">{message}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard title="Notas" subtitle="Historial rapido del contacto.">
          <form className="mb-4 space-y-3" onSubmit={handleAddNote}>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Escribe una nota interna"
            />
            <button className="bg-emerald-500 text-slate-950" type="submit">
              Guardar nota
            </button>
          </form>
          <div className="space-y-3">
            {contact.notes.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                <p className="text-sm text-slate-200">{item.body}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Oportunidades" subtitle="Vista comercial del contacto.">
            <div className="space-y-3">
              {contact.opportunities.map((opp) => (
                <div key={opp.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-white">{opp.title}</p>
                      <p className="text-sm text-slate-400">Etapa: {opp.stage}</p>
                    </div>
                    <span className="badge">${opp.amount || 0}</span>
                  </div>
                </div>
              ))}
              {contact.opportunities.length === 0 ? (
                <p className="text-sm text-slate-400">No hay oportunidades aun.</p>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard title="Tareas" subtitle="Pendientes y seguimiento.">
            <div className="space-y-3">
              {contact.tasks.map((task) => (
                <div key={task.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                  <p className="font-medium text-white">{task.title}</p>
                  <p className="text-sm text-slate-400">Estado: {task.status}</p>
                  {task.dueAt ? (
                    <p className="mt-1 text-xs text-slate-500">
                      Vence: {new Date(task.dueAt).toLocaleString()}
                    </p>
                  ) : null}
                </div>
              ))}
              {contact.tasks.length === 0 ? (
                <p className="text-sm text-slate-400">No hay tareas asociadas.</p>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard title="Citas" subtitle="Agenda y asistencia del contacto.">
            <div className="space-y-3">
              {contact.appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/50 p-4"
                >
                  <p className="font-medium text-white">{appointment.service.name}</p>
                  <p className="text-sm text-slate-400">
                    {new Date(appointment.startAt).toLocaleString()} · {appointment.resource.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Estado: {appointment.status}</p>
                </div>
              ))}
              {contact.appointments.length === 0 ? (
                <p className="text-sm text-slate-400">No hay citas registradas.</p>
              ) : null}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
