'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPost } from '../../lib/api';
import { getWorkspaceId } from '../../lib/workspace';
import { SectionCard } from '../../components/section-card';

type Contact = {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  source?: string;
  _count?: {
    notes: number;
    opportunities: number;
    appointments: number;
    tasks: number;
  };
};

export default function ContactsPage() {
  const workspaceId = useMemo(() => getWorkspaceId(), []);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    source: 'WhatsApp Web',
  });

  async function loadContacts() {
    if (!workspaceId) {
      setMessage('No hay workspace activo. Ve a onboarding primero.');
      return;
    }

    try {
      const data = await apiGet<Contact[]>(`/contacts?workspaceId=${workspaceId}`);
      setContacts(data);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudieron cargar los contactos');
    }
  }

  useEffect(() => {
    loadContacts();
  }, [workspaceId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!workspaceId) return;

    try {
      await apiPost('/contacts', {
        workspaceId,
        fullName: form.fullName,
        phone: form.phone,
        email: form.email || undefined,
        source: form.source || undefined,
      });
      setForm({ fullName: '', phone: '', email: '', source: 'WhatsApp Web' });
      await loadContacts();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo crear el contacto');
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <SectionCard title="Nuevo contacto" subtitle="Base para el modulo contacto 360.">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Nombre</label>
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Telefono</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Origen</label>
            <input
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            />
          </div>
          <button className="bg-emerald-500 text-slate-950" type="submit">
            Guardar contacto
          </button>
          {message ? <p className="text-sm text-slate-300">{message}</p> : null}
        </form>
      </SectionCard>

      <SectionCard title="Contactos" subtitle="Cada tarjeta enlaza al detalle 360 del contacto.">
        <div className="space-y-3">
          {contacts.map((contact) => (
            <Link
              key={contact.id}
              href={`/contacts/${contact.id}`}
              className="block rounded-xl border border-slate-800 bg-slate-950/50 p-4 hover:border-emerald-500"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-white">{contact.fullName}</h3>
                  <p className="mt-1 text-sm text-slate-400">{contact.phone}</p>
                  {contact.email ? <p className="text-sm text-slate-500">{contact.email}</p> : null}
                </div>
                <span className="badge">{contact.source || 'Sin origen'}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                <span className="badge">Notas: {contact._count?.notes || 0}</span>
                <span className="badge">Oportunidades: {contact._count?.opportunities || 0}</span>
                <span className="badge">Citas: {contact._count?.appointments || 0}</span>
                <span className="badge">Tareas: {contact._count?.tasks || 0}</span>
              </div>
            </Link>
          ))}
          {contacts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-6 text-sm text-slate-400">
              Aun no hay contactos.
            </div>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
