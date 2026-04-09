'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPatch, apiPost } from '../../lib/api';
import { getWorkspaceId } from '../../lib/workspace';
import { SectionCard } from '../../components/section-card';

type ContactOption = { id: string; fullName: string };

type Opportunity = {
  id: string;
  title: string;
  stage: 'NEW' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';
  amount?: number | null;
  contact: { fullName: string };
};

const stages: Opportunity['stage'][] = [
  'NEW',
  'QUALIFIED',
  'PROPOSAL',
  'NEGOTIATION',
  'WON',
  'LOST',
];

export default function PipelinePage() {
  const workspaceId = useMemo(() => getWorkspaceId(), []);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    contactId: '',
    title: '',
    amount: '',
    stage: 'NEW',
  });

  async function loadData() {
    if (!workspaceId) {
      setMessage('No hay workspace activo. Ve a onboarding primero.');
      return;
    }

    try {
      const [opps, contactRows] = await Promise.all([
        apiGet<Opportunity[]>(`/opportunities?workspaceId=${workspaceId}`),
        apiGet<ContactOption[]>(`/contacts?workspaceId=${workspaceId}`),
      ]);
      setOpportunities(opps);
      setContacts(contactRows);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo cargar el pipeline');
    }
  }

  useEffect(() => {
    loadData();
  }, [workspaceId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!workspaceId) return;

    try {
      await apiPost('/opportunities', {
        workspaceId,
        contactId: form.contactId,
        title: form.title,
        amount: form.amount ? Number(form.amount) : undefined,
        stage: form.stage,
      });
      setForm({ contactId: '', title: '', amount: '', stage: 'NEW' });
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo crear la oportunidad');
    }
  }

  async function updateStage(id: string, stage: Opportunity['stage']) {
    if (!workspaceId) return;

    try {
      await apiPatch(`/opportunities/${id}/stage?workspaceId=${workspaceId}`, { stage });
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo actualizar la etapa');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.2em] text-emerald-400">Pipeline</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Embudo de ventas MVP</h1>
      </div>

      {message ? <div className="card text-sm text-slate-300">{message}</div> : null}

      <SectionCard title="Nueva oportunidad" subtitle="Crea una oportunidad desde un contacto existente.">
        <form className="grid gap-4 md:grid-cols-4" onSubmit={handleSubmit}>
          <select
            value={form.contactId}
            onChange={(e) => setForm({ ...form, contactId: e.target.value })}
            required
          >
            <option value="">Selecciona contacto</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.fullName}
              </option>
            ))}
          </select>
          <input
            placeholder="Titulo"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <input
            placeholder="Monto"
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
          <div className="flex gap-3">
            <select
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as Opportunity['stage'] })}
            >
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
            <button className="bg-emerald-500 text-slate-950" type="submit">
              Crear
            </button>
          </div>
        </form>
      </SectionCard>

      <div className="grid gap-4 xl:grid-cols-6">
        {stages.map((stage) => (
          <div key={stage} className="card min-h-[320px]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-white">{stage}</h2>
              <span className="badge">
                {opportunities.filter((item) => item.stage === stage).length}
              </span>
            </div>
            <div className="space-y-3">
              {opportunities
                .filter((item) => item.stage === stage)
                .map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <p className="font-medium text-white">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.contact.fullName}</p>
                    <p className="mt-1 text-xs text-slate-500">${item.amount || 0}</p>
                    <select
                      className="mt-3"
                      value={item.stage}
                      onChange={(e) => updateStage(item.id, e.target.value as Opportunity['stage'])}
                    >
                      {stages.map((currentStage) => (
                        <option key={currentStage} value={currentStage}>
                          {currentStage}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
