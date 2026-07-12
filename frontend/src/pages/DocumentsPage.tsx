import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Alert, Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Skeleton, TextField } from '@mui/material'
import { api, type Page, xof } from '../api'
import { canDelete, canWrite } from '../authz'
import { useEntities } from '../hooks/useApiData'
import type { Entity } from '../types'
import { EmptyState, PageTitle, StatusBadge } from '../components/ui'

export function DocumentsPage() {
  const leases = useEntities('/api/leases')
  const [lease, setLease] = useState<Entity | null>(null)
  const [documents, setDocuments] = useState<Entity[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const writable = canWrite()
  useEffect(() => { if (!lease && leases.length > 0) setLease(leases[0]) }, [lease, leases])
  const loadDocuments = useCallback(() => {
    if (!lease) {
      setDocuments([])
      return
    }
    setLoading(true)
    setError('')
    void api<Page<Entity>>(`/api/leases/${lease.id}/documents?size=100&sort=createdAt,desc`)
      .then(page => setDocuments(page.content))
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [lease])
  useEffect(() => { loadDocuments() }, [loadDocuments])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!lease) return
    const raw = Object.fromEntries(new FormData(event.currentTarget))
    try {
      await api(`/api/leases/${lease.id}/documents`, { method: 'POST', body: JSON.stringify(raw) })
      setOpen(false)
      loadDocuments()
    } catch (e) {
      setError((e as Error).message)
    }
  }
  async function archive(id: string) {
    if (!confirm('Archiver ce document ?')) return
    try {
      await api(`/api/lease-documents/${id}`, { method: 'DELETE' })
      loadDocuments()
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <>
      <PageTitle title="Documents de contrats" subtitle="Centralisez contrats de bail, avenants et pièces liées." action={writable && lease ? <Button variant="contained" onClick={() => setOpen(true)}>Ajouter un document</Button> : undefined} />
      {error && <Alert severity="error" className="mb-6">{error}</Alert>}
      <Autocomplete className="mb-6 max-w-2xl" options={leases} value={lease} onChange={(_, value) => setLease(value)} getOptionLabel={option => `Bail ${String(option.startDate)} - ${xof(Number(option.monthlyRent))}`} renderInput={params => <TextField {...params} label="Choisir un bail" />} />
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {loading && Array.from({ length: 3 }).map((_, index) => <div key={index} className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200/70"><Skeleton height={34} /><Skeleton height={24} /><Skeleton height={48} /></div>)}
        {!loading && documents.map(document => <article key={document.id} className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-700">{String(document.type)}</p>
              <h3 className="mt-2 text-xl font-black text-slate-950">{String(document.name)}</h3>
            </div>
            <StatusBadge value={document.status} />
          </div>
          <p className="mt-4 break-all text-sm text-slate-500">{String(document.documentUrl)}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button size="small" variant="outlined" onClick={() => window.open(String(document.documentUrl), '_blank', 'noopener')}>Ouvrir</Button>
            {writable && canDelete() && <Button size="small" color="error" onClick={() => archive(document.id)}>Archiver</Button>}
          </div>
        </article>)}
      </section>
      {!loading && documents.length === 0 && <EmptyState label="Aucun document n'est rattaché à ce bail." />}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <form onSubmit={submit}>
          <DialogTitle>Ajouter un document</DialogTitle>
          <DialogContent><div className="mt-2 grid gap-4">
            <TextField name="name" label="Nom du document" required />
            <TextField select name="type" label="Type" defaultValue="LEASE_CONTRACT">
              {['LEASE_CONTRACT', 'AMENDMENT', 'ID_DOCUMENT', 'RECEIPT_SUPPORT', 'OTHER'].map(option => <MenuItem key={option} value={option}>{option}</MenuItem>)}
            </TextField>
            <TextField name="documentUrl" label="Lien du document" required />
          </div></DialogContent>
          <DialogActions><Button onClick={() => setOpen(false)}>Annuler</Button><Button type="submit" variant="contained">Enregistrer</Button></DialogActions>
        </form>
      </Dialog>
    </>
  )
}
