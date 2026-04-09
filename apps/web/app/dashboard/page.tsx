'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiGet } from '../../lib/api';
import { getWorkspaceId } from '../../lib/workspace';
import { SectionCard } from '../../components/section-card';

type Summary = {
  contacts: number;
  opportunities: number;
  openTasks: number;
  appointmentsToday: number;
  remindersPending: number;
  pipelineByStage: Record<string, number>;
};

const emptySummary: Summary = {
  contacts: 0,
  opportunities: 0,
  openTasks: 0,
  appointmentsToday: 0,
  remindersPending: 0,
  pipelineByStage: {},
};

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [message, setMessage] = useState('');
  const workspaceId = useMemo(() => getWorkspaceId(), []);

  useEffect(() => {
    if (!workspaceId) {
      setMessage('Primero crea un workspace en onboarding o usa el workspace del seed.');
      return;
    }

    apiGet<Summary>(`/dashboard/summary?workspaceId=${workspaceId}`)
      .then(setSummary)
      .catch((error) => setMessage(error.message));
  }, [workspaceId]);

  const cards = [
    { label: 'Contactos', value: summary.contacts },
    { label: 'Oportunidades', value: summary.opportunities },
    { label: 'Tareas abiertas', value: summary.openTasks },
    { label: 'Citas hoy', value: summary.appointmentsToday },
    { label: 'Recordatorios pendientes', value: summary.remindersPending },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.2em] text-emerald-400">Dashboard</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Operacion del MVP</h1>
        <p className="mt-2 text-sm text-slate-400">
          Vista basica para seguimiento de ventas, tareas y citas.
        </p>
        {workspaceId ? <p className="mt-2 text-xs text-slate-500">Workspace: {workspaceId}</p> : null}
      </div>

      {message ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          {message}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="card">
            <p className="text-sm text-slate-400">{card.label}</p>
            <p className="mt-3 text-4xl font-bold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <SectionCard title="Pipeline por etapa" subtitle="Conteo rapido para el tablero comercial.">
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          {['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'].map((stage) => (
            <div key={stage} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">{stage}</p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {summary.pipelineByStage[stage] || 0}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
