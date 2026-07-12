import { useEffect, useState } from 'react'
import { Alert, Skeleton } from '@mui/material'
import { api, xof } from '../api'
import { BarChart, DonutKpi, InfoLine, PageTitle } from '../components/ui'
import { percent } from '../presentation'

export function DashboardPage() {
  const [data, setData] = useState<Record<string, number>>({})
  const [dashboardError, setDashboardError] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => { api<Record<string, number>>('/api/dashboard/summary').then(setData).catch(e => setDashboardError(e.message)).finally(() => setLoading(false)) }, [])
  const expectedRent = data.expectedRent ?? 0
  const collectedRent = data.collectedRent ?? 0
  const unpaidRent = data.unpaidRent ?? 0
  const units = data.units ?? 0
  const activeLeases = data.activeLeases ?? 0
  const properties = data.properties ?? 0
  const tenants = data.tenants ?? 0
  const collectionRate = percent(collectedRent, expectedRent)
  const unpaidRate = percent(unpaidRent, expectedRent)
  const occupiedRate = percent(activeLeases, units)
  const kpis = [
    { label: 'Loyers encaissés', value: xof(collectedRent), hint: `${collectionRate}% du montant attendu`, tone: 'from-blue-600 to-indigo-500' },
    { label: 'Reste à encaisser', value: xof(unpaidRent), hint: `${unpaidRate}% à relancer`, tone: 'from-rose-500 to-orange-400' },
    { label: 'Occupation du parc', value: `${occupiedRate}%`, hint: `${activeLeases} contrats actifs`, tone: 'from-sky-500 to-blue-500' },
    { label: 'Patrimoine suivi', value: `${properties} biens`, hint: `${units} unités au total`, tone: 'from-slate-800 to-slate-600' },
  ]
  return (
    <>
      <PageTitle title="Tableau de bord" subtitle="Vos indicateurs essentiels pour suivre occupation, encaissements et relances." />
      {dashboardError && <Alert severity="error" className="mb-6">{dashboardError}</Alert>}
      <section className="mb-8 overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-600 p-8 text-white shadow-2xl shadow-blue-200">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-100">Pilotage du mois</p>
            <h3 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">Gardez les loyers, l’occupation et les relances sous contrôle.</h3>
            <p className="mt-4 max-w-2xl text-blue-50">Cette vue rassemble les signaux clés pour préparer les actions de la journée : encaisser, relancer, louer et suivre le portefeuille.</p>
          </div>
          <div className="rounded-[2rem] bg-white/15 p-6 backdrop-blur">
            <p className="text-sm font-bold text-blue-100">Montant attendu</p>
            {loading ? <Skeleton height={54} /> : <p className="mt-2 text-4xl font-black">{xof(expectedRent)}</p>}
            <p className="mt-3 text-sm text-blue-50">Somme des loyers à suivre sur la période.</p>
          </div>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(kpi => (
          <section key={kpi.label} className="overflow-hidden rounded-3xl border border-white bg-white/90 shadow-xl shadow-slate-200/70">
            <div className={`h-2 bg-gradient-to-r ${kpi.tone}`} />
            <div className="p-6">
              <p className="text-sm font-semibold text-slate-500">{kpi.label}</p>
              {loading ? <Skeleton height={48} /> : <p className="mt-3 text-3xl font-black text-slate-950">{kpi.value}</p>}
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">{kpi.hint}</p>
            </div>
          </section>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        {loading ? <Skeleton variant="rounded" height={320} /> : <DonutKpi label="Taux d’occupation" value={activeLeases} total={units} caption="Lots occupés" />}
        {loading ? <Skeleton variant="rounded" height={320} /> : <BarChart rows={[
          { label: 'Biens en gestion', value: properties, color: '#2563eb' },
          { label: 'Unités suivies', value: units, color: '#38bdf8' },
          { label: 'Locataires actifs', value: tenants, color: '#6366f1' },
          { label: 'Contrats actifs', value: activeLeases, color: '#0f172a' },
        ]} />}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-500">Encaissement</p>
              <h3 className="text-2xl font-black text-slate-950">Progression du mois</h3>
            </div>
            <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-black text-blue-700">{collectionRate}%</span>
          </div>
          <div className="h-5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400" style={{ width: `${collectionRate}%` }} />
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <InfoLine label="Attendu" value={xof(expectedRent)} />
            <InfoLine label="Encaissé" value={xof(collectedRent)} />
            <InfoLine label="À relancer" value={xof(unpaidRent)} />
          </div>
        </section>
        <section className="rounded-[2rem] border border-rose-100 bg-rose-50 p-6 shadow-xl shadow-rose-100/70">
          <p className="text-sm font-bold text-rose-600">Priorité opérationnelle</p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">Relances à préparer</h3>
          <p className="mt-3 text-slate-600">Concentrez-vous sur les échéances échues non soldées avant de créer de nouveaux dossiers.</p>
          <p className="mt-6 text-4xl font-black text-rose-600">{xof(unpaidRent)}</p>
        </section>
      </div>
    </>
  )
}
