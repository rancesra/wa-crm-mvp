'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPatch, apiPost } from '../../lib/api';
import { getWorkspaceId } from '../../lib/workspace';
import { SectionCard } from '../../components/section-card';

type Appointment = {
  id: string;
  status: 'TENTATIVE' | 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED' | 'RESCHEDULED';
  startAt: string;
  endAt: string;
  contact: { fullName: string };
  service: { name: string };
  resource: { name: string };
  reminders: Array<{ id: string; scheduledAt: string; status: string }>;
};

type LookupData = {
  contacts: Array<{ id: string; fullName: string }>;
  services: Array<{ id: string; name: string }>;
  resources: Array<{ id: string; name: string }>;
};

export default function AgendaPage() {
  const workspaceId = useMemo(() => getWorkspaceId(), []);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [lookups, setLookups] = useState<LookupData>({ contacts: [], services: [], resources: [] });
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    contactId: '',
    serviceId: '',
    resourceId: '',
    startAt: '',
    endAt: '',
  });

  async function loadData() {
    if (!workspaceId) {
      setMessage('No hay workspace activo. Ve a onboarding primero.');
      return;
    }

    try {
      const [appointmentRows, lookupRows] = await Promise.all([
        apiGet<Appointment[]>(`/appointments?workspaceId=${workspaceId}`),
        apiGet<LookupData>(`/appointments/lookups?workspaceId=${workspaceId}`),
      ]);
      setAppointments(appointmentRows);
      setLookups(lookupRows);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo cargar la agenda');
    }
  }

  useEffect(() => {
    loadData();
  }, [workspaceId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!workspaceId) return;

    try {
      await apiPost('/appointments', {
        workspaceId,
        contactId: form.contactId,
        serviceId: form.serviceId,
        resourceId: form.resourceId,
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
      });
      setForm({ contactId: '', serviceId: '', resourceId: '', startAt: '', endAt: '' });
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo crear la cita');
    }
  }

  async function updateStatus(id: string, status: Appointment['status']) {
    if (!workspaceId) return;

    try {
      await apiPatch(`/appointments/${id}/status?workspaceId=${workspaceId}`, { status });
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo actualizar la cita');
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <SectionCard title="Nueva cita" subtitle="Agenda MVP con validacion de solapamientos por recurso.">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <select
            value={form.contactId}
            onChange={(e) => setForm({ ...form, contactId: e.target.value })}
            required
          >
            <option value="">Selecciona contacto</option>
            {lookups.contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.fullName}
              </option>
            ))}
          </select>
          <select
            value={form.serviceId}
            onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
            required
          >
            <option value="">Selecciona servicio</option>
            {lookups.services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
          <select
            value={form.resourceId}
            onChange={(e) => setForm({ ...form, resourceId: e.target.value })}
            required
          >
            <option value="">Selecciona recurso</option>
            {lookups.resources.map((resource) => (
              <option key={resource.id} value={resource.id}>
                {resource.name}
              </option>
            ))}
          </select>
          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="datetime-local"
              value={form.startAt}
              onChange={(e) => setForm({ ...form, startAt: e.target.value })}
              required
            />
            <input
              type="datetime-local"
              value={form.endAt}
              onChange={(e) => setForm({ ...form, endAt: e.target.value })}
              required
            />
          </div>
          <button className="bg-emerald-500 text-slate-950" type="submit">
            Crear cita
          </button>
          {message ? <p className="text-sm text-slate-300">{message}</p> : null}
        </form>
      </SectionCard>

      <SectionCard title="Agenda" subtitle="Citas y recordatorios programados.">
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <div key={appointment.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-medium text-white">{appointment.contact.fullName}</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {appointment.service.name} · {appointment.resource.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(appointment.startAt).toLocaleString()} -{' '}
                    {new Date(appointment.endAt).toLocaleTimeString()}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-300">
                    <span className="badge">Estado: {appointment.status}</span>
                    <span className="badge">
                      Recordatorios: {appointment.reminders.length}
                    </span>
                  </div>
                </div>
                <select
                  value={appointment.status}
                  onChange={(e) => updateStatus(appointment.id, e.target.value as Appointment['status'])}
                >
                  <option value="TENTATIVE">TENTATIVE</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="NO_SHOW">NO_SHOW</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="RESCHEDULED">RESCHEDULED</option>
                </select>
              </div>
            </div>
          ))}
          {appointments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-6 text-sm text-slate-400">
              Aun no hay citas.
            </div>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
