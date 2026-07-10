import { useMemo, useState } from 'react'
import { Alert, Autocomplete, Button, Skeleton, TextField } from '@mui/material'
import { api, session, xof } from '../api'
import { canWrite } from '../authz'
import { useEntities, usePage } from '../hooks/useApiData'
import type { Entity } from '../types'
import { EmptyState, PageTitle, StatusBadge } from '../components/ui'

export function BillingPage() {
  const { rows, loading, error, setError, load } = usePage('/api/rent-charges')
  const [lease, setLease] = useState<Entity | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const leases = useEntities('/api/leases')
  const visibleRows = useMemo(() => lease ? rows.filter(row => row.leaseId === lease.id) : rows, [rows, lease])
  async function pay(id: string, balance: number) {
    const value = prompt(`Montant à enregistrer (solde ${balance} XOF)`)
    if (!value) return
    setPending(id)
    try {
      await api(`/api/rent-charges/${id}/payments`, { method: 'POST', headers: { 'Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify({ amount: Number(value), paymentDate: new Date().toISOString().slice(0, 10), method: 'CASH', reference: '' }) })
      load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setPending(null)
    }
  }
  async function reminder(id: string) { try { const result = await api<{ whatsappUrl: string }>(`/api/rent-charges/${id}/reminder-preview`, { method: 'POST' }); window.open(result.whatsappUrl, '_blank', 'noopener') } catch (e) { setError((e as Error).message) } }
  async function receipt(id: string) {
    try {
      const result = await api<{ id: string }>(`/api/rent-charges/${id}/receipt`, { method: 'POST' })
      const response = await fetch(`/api/receipts/${result.id}/pdf`, { headers: { Authorization: `Bearer ${session.token()}` } })
      if (!response.ok) throw new Error('Téléchargement impossible')
      const url = URL.createObjectURL(await response.blob())
      window.open(url, '_blank', 'noopener')
      setTimeout(() => URL.revokeObjectURL(url), 30_000)
    } catch (e) { setError((e as Error).message) }
  }
  return (
    <>
      <PageTitle title="Loyers et paiements" subtitle="Suivi des échéances, encaissements, relances et quittances." />
      {error && <Alert severity="error" className="mb-6">{error}</Alert>}
      <Autocomplete className="mb-5 max-w-xl" options={leases} value={lease} onChange={(_, value) => setLease(value)} getOptionLabel={option => `${String(option.startDate)} - ${xof(Number(option.monthlyRent))}`} renderInput={params => <TextField {...params} label="Filtrer par bail" />} />
      <section className="overflow-hidden rounded-[2rem] border border-white bg-white/85 shadow-xl shadow-slate-200/70">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/80"><tr>{['Échéance', 'Dû', 'Payé', 'Solde', 'Statut', 'Actions'].map(label => <th key={label} className="px-5 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">{label}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {loading && Array.from({ length: 4 }).map((_, index) => <tr key={index}><td colSpan={6} className="px-5 py-4"><Skeleton height={32} /></td></tr>)}
              {!loading && visibleRows.map(row => <tr key={row.id} className="hover:bg-slate-50/70"><td className="px-5 py-4">{String(row.dueDate)}</td><td className="px-5 py-4">{xof(Number(row.amountDue))}</td><td className="px-5 py-4">{xof(Number(row.amountPaid))}</td><td className="px-5 py-4 font-bold">{xof(Number(row.balance))}</td><td className="px-5 py-4"><StatusBadge value={row.status} /></td><td className="space-x-2 px-5 py-4"><Button size="small" disabled={!canWrite() || Number(row.balance) === 0 || pending === row.id} onClick={() => pay(row.id, Number(row.balance))}>Paiement</Button><Button size="small" disabled={!canWrite() || Number(row.balance) === 0} onClick={() => reminder(row.id)}>WhatsApp</Button><Button size="small" disabled={!canWrite() || Number(row.balance) !== 0} onClick={() => receipt(row.id)}>Quittance</Button></td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
      {!loading && visibleRows.length === 0 && <div className="mt-6"><EmptyState label="Aucune échéance à afficher pour ce filtre." /></div>}
    </>
  )
}
