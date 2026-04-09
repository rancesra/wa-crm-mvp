'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiGet, apiPost } from '../../lib/api';
import { setWorkspaceId } from '../../lib/workspace';
import { SectionCard } from '../../components/section-card';

type Kit = {
  code: 'SALES' | 'BARBERSHOP' | 'CLINIC_BASIC';
  name: string;
  businessMode: 'SALES' | 'APPOINTMENTS' | 'MIXED';
  features: Record<string, unknown>;
  defaults: { services: string[]; resources: string[] };
};

export default function OnboardingPage() {
  const router = useRouter();
  const [kits, setKits] = useState<Kit[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    workspaceName: '',
    ownerName: '',
    ownerEmail: '',
    businessMode: 'MIXED',
    verticalCode: 'BARBERSHOP',
    teamSize: '3',
  });

  useEffect(() => {
    apiGet<Kit[]>('/onboarding/kits')
      .then(setKits)
      .catch((error) => setMessage(error.message));
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const data = await apiPost<{ workspaceId: string }>('/onboarding/bootstrap', {
        ...form,
        teamSize: Number(form.teamSize),
      });

      setWorkspaceId(data.workspaceId);
      setMessage(`Workspace creado: ${data.workspaceId}`);
      router.push('/dashboard');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo crear el workspace');
    } finally {
      setLoading(false);
    }
  }

  function selectKit(kit: Kit) {
    setForm((current) => ({
      ...current,
      verticalCode: kit.code,
      businessMode: kit.businessMode,
    }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <SectionCard
        title="Onboarding adaptativo"
        subtitle="Configura el workspace segun tu caso de uso inicial."
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Nombre del negocio</label>
              <input
                value={form.workspaceName}
                onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
                placeholder="Mi negocio"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Nombre del owner</label>
              <input
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                placeholder="Tu nombre"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <input
                type="email"
                value={form.ownerEmail}
                onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                placeholder="correo@empresa.com"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Tamano del equipo</label>
              <input
                type="number"
                min="1"
                value={form.teamSize}
                onChange={(e) => setForm({ ...form, teamSize: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Modo de negocio</label>
              <select
                value={form.businessMode}
                onChange={(e) => setForm({ ...form, businessMode: e.target.value })}
              >
                <option value="SALES">Ventas</option>
                <option value="APPOINTMENTS">Citas</option>
                <option value="MIXED">Mixto</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Vertical</label>
              <select
                value={form.verticalCode}
                onChange={(e) => setForm({ ...form, verticalCode: e.target.value })}
              >
                <option value="SALES">Ventas</option>
                <option value="BARBERSHOP">Barberia</option>
                <option value="CLINIC_BASIC">Clinica basica</option>
              </select>
            </div>
          </div>

          <button type="submit" className="bg-emerald-500 text-slate-950" disabled={loading}>
            {loading ? 'Creando...' : 'Crear workspace'}
          </button>

          {message ? <p className="text-sm text-slate-300">{message}</p> : null}
        </form>
      </SectionCard>

      <SectionCard
        title="Kits disponibles"
        subtitle="Selecciona uno para preconfigurar modulos y defaults."
      >
        <div className="space-y-3">
          {kits.map((kit) => (
            <button
              key={kit.code}
              type="button"
              onClick={() => selectKit(kit)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-left hover:border-emerald-500"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-white">{kit.name}</h3>
                  <p className="mt-1 text-sm text-slate-400">Modo: {kit.businessMode}</p>
                </div>
                <span className="badge">{kit.code}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                {Object.entries(kit.features)
                  .filter(([, value]) => value === true)
                  .map(([key]) => (
                    <span key={key} className="badge">
                      {key}
                    </span>
                  ))}
              </div>
            </button>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
