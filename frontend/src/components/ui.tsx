import { displayLabel, percent, statusTone } from '../presentation'
import type { ReactNode } from 'react'

export function StatusBadge({ value }: { value: unknown }) {
  const text = String(value ?? '')
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ${statusTone[text] ?? 'bg-slate-50 text-slate-600 ring-slate-200'}`}>{displayLabel[text] ?? text}</span>
}

export function EmptyState({ label }: { label: string }) {
  return <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-10 text-center"><p className="text-lg font-bold text-slate-800">Aucune donnée</p><p className="mt-2 text-slate-500">{label}</p></div>
}

export function InfoLine({ label, value }: { label: string; value: unknown }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">{label}</p><p className="mt-1 font-semibold text-slate-900">{String(value ?? 'Non renseigné')}</p></div>
}

export function MetricCard({ label, value, hint }: { label: string; value: unknown; hint?: string }) {
  return <section className="rounded-3xl border border-white bg-white/85 p-5 shadow-xl shadow-slate-200/70"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-black text-slate-950">{String(value)}</p>{hint && <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">{hint}</p>}</section>
}

export function DonutKpi({ label, value, total, caption, color = '#2563eb' }: { label: string; value: number; total: number; caption: string; color?: string }) {
  const rate = percent(value, total)
  return (
    <section className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70">
      <div className="flex items-center gap-5">
        <div className="grid h-28 w-28 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${color} ${rate * 3.6}deg, #e2e8f0 0deg)` }}>
          <div className="grid h-20 w-20 place-items-center rounded-full bg-white text-2xl font-black text-slate-950">{rate}%</div>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-black text-slate-950">{caption}</p>
          <p className="mt-1 text-sm text-slate-500">{value} sur {total || 0}</p>
        </div>
      </div>
    </section>
  )
}

export function BarChart({ rows }: { rows: Array<{ label: string; value: number; color?: string }> }) {
  const max = Math.max(...rows.map(row => row.value), 1)
  return (
    <section className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-500">Volume d’activité</p>
          <h3 className="mt-1 text-2xl font-black text-slate-950">Portefeuille suivi</h3>
        </div>
      </div>
      <div className="space-y-5">
        {rows.map(row => (
          <div key={row.label}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-bold text-slate-700">{row.label}</span>
              <span className="font-black text-slate-950">{row.value}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full" style={{ width: `${Math.max(8, (row.value / max) * 100)}%`, background: row.color ?? '#2563eb' }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function PersonAvatar({ name }: { name: unknown }) {
  const initials = String(name ?? '?').split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  return <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-slate-950 to-blue-700 text-lg font-black text-white">{initials || '?'}</div>
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold text-blue-700">MVP Démo Client</p><h2 className="mt-1 text-3xl font-black text-slate-950 sm:text-4xl">{title}</h2><p className="mt-2 text-slate-500">{subtitle}</p></div>{action}</div>
}
