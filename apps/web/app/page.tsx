import Link from 'next/link';

const features = [
  'Overlay sobre WhatsApp Web',
  'Contacto 360 con notas, oportunidades y citas',
  'Pipeline comercial',
  'Tareas y seguimiento',
  'Agenda y recordatorios',
  'Dashboard basico',
  'Onboarding adaptativo',
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="card overflow-hidden">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <span className="badge">MVP comercialmente vendible</span>
            <h1 className="mt-4 text-4xl font-bold text-white lg:text-5xl">
              CRM de ventas y citas encima de WhatsApp Web
            </h1>
            <p className="mt-4 max-w-3xl text-lg text-slate-300">
              Esta base ya viene preparada para empezar en VS Code con Next.js, NestJS,
              PostgreSQL, Redis y una extension Chrome MV3 para el overlay.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/onboarding" className="bg-emerald-500 text-slate-950">
                Crear workspace
              </Link>
              <Link href="/dashboard" className="border border-slate-700 text-slate-100">
                Ver dashboard
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-300">
              Modulos iniciales
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              {features.map((feature) => (
                <li key={feature} className="rounded-xl border border-slate-800 px-3 py-2">
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card">
          <h2 className="text-xl font-semibold text-white">Ventas</h2>
          <p className="mt-3 text-sm text-slate-400">
            Lead a oportunidad, seguimiento y cierre desde el chat.
          </p>
        </div>
        <div className="card">
          <h2 className="text-xl font-semibold text-white">Barberia</h2>
          <p className="mt-3 text-sm text-slate-400">
            Agenda por barbero, servicios, recordatorios y rebooking.
          </p>
        </div>
        <div className="card">
          <h2 className="text-xl font-semibold text-white">Clinica basica</h2>
          <p className="mt-3 text-sm text-slate-400">
            Agenda administrativa para consultas, confirmaciones y no-show.
          </p>
        </div>
      </section>
    </div>
  );
}
