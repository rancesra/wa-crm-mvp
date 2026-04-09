'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPatch, apiPost } from '../../lib/api';
import { getWorkspaceId } from '../../lib/workspace';
import { SectionCard } from '../../components/section-card';

type Task = {
  id: string;
  title: string;
  description?: string;
  status: 'OPEN' | 'DONE' | 'CANCELED';
  dueAt?: string | null;
  contact?: { fullName: string } | null;
  opportunity?: { title: string } | null;
};

type ContactOption = { id: string; fullName: string };

export default function TasksPage() {
  const workspaceId = useMemo(() => getWorkspaceId(), []);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueAt: '',
    contactId: '',
  });

  async function loadData() {
    if (!workspaceId) {
      setMessage('No hay workspace activo. Ve a onboarding primero.');
      return;
    }

    try {
      const [taskRows, contactRows] = await Promise.all([
        apiGet<Task[]>(`/tasks?workspaceId=${workspaceId}`),
        apiGet<ContactOption[]>(`/contacts?workspaceId=${workspaceId}`),
      ]);
      setTasks(taskRows);
      setContacts(contactRows);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudieron cargar las tareas');
    }
  }

  useEffect(() => {
    loadData();
  }, [workspaceId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!workspaceId) return;

    try {
      await apiPost('/tasks', {
        workspaceId,
        title: form.title,
        description: form.description,
        dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : undefined,
        contactId: form.contactId || undefined,
      });
      setForm({ title: '', description: '', dueAt: '', contactId: '' });
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo crear la tarea');
    }
  }

  async function updateStatus(id: string, status: Task['status']) {
    if (!workspaceId) return;

    try {
      await apiPatch(`/tasks/${id}/status?workspaceId=${workspaceId}`, { status });
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo actualizar la tarea');
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <SectionCard title="Nueva tarea" subtitle="Seguimiento operativo del equipo.">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            placeholder="Titulo"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <textarea
            rows={4}
            placeholder="Descripcion"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <input
            type="datetime-local"
            value={form.dueAt}
            onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
          />
          <select
            value={form.contactId}
            onChange={(e) => setForm({ ...form, contactId: e.target.value })}
          >
            <option value="">Sin contacto</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.fullName}
              </option>
            ))}
          </select>
          <button className="bg-emerald-500 text-slate-950" type="submit">
            Crear tarea
          </button>
          {message ? <p className="text-sm text-slate-300">{message}</p> : null}
        </form>
      </SectionCard>

      <SectionCard title="Tareas" subtitle="Abiertas, hechas o canceladas.">
        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-medium text-white">{task.title}</h3>
                  {task.description ? (
                    <p className="mt-1 text-sm text-slate-400">{task.description}</p>
                  ) : null}
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
                    <span className="badge">Estado: {task.status}</span>
                    {task.contact ? <span className="badge">Contacto: {task.contact.fullName}</span> : null}
                    {task.opportunity ? (
                      <span className="badge">Oportunidad: {task.opportunity.title}</span>
                    ) : null}
                  </div>
                  {task.dueAt ? (
                    <p className="mt-2 text-xs text-slate-500">
                      Vence: {new Date(task.dueAt).toLocaleString()}
                    </p>
                  ) : null}
                </div>
                <select
                  value={task.status}
                  onChange={(e) => updateStatus(task.id, e.target.value as Task['status'])}
                >
                  <option value="OPEN">OPEN</option>
                  <option value="DONE">DONE</option>
                  <option value="CANCELED">CANCELED</option>
                </select>
              </div>
            </div>
          ))}
          {tasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-6 text-sm text-slate-400">
              No hay tareas cargadas.
            </div>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
