import { useEffect, useState, type FormEvent } from 'react'
import { Alert, Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Skeleton, TextField } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { canDelete, canWrite } from '../../authz'
import { useEntities, usePage } from '../../hooks/useApiData'
import { displayLabel, propertyImage } from '../../presentation'
import type { Entity, Field } from '../../types'
import { EmptyState, InfoLine, PageTitle, PersonAvatar, StatusBadge } from '../ui'

function LookupField({ field, defaultValue, disabled }: { field: Field; defaultValue: string; disabled?: boolean }) {
  const rows = useEntities(field.lookup!.endpoint)
  const [value, setValue] = useState<Entity | null>(null)
  useEffect(() => { setValue(rows.find(row => row.id === defaultValue) ?? null) }, [rows, defaultValue])
  return (
    <>
      <input type="hidden" name={field.key} value={value?.id ?? ''} />
      <Autocomplete disabled={disabled} options={rows} value={value} onChange={(_, next) => setValue(next)} getOptionLabel={row => `${String(row[field.lookup!.labelKey] ?? '')}${field.lookup!.secondaryKey ? ` - ${String(row[field.lookup!.secondaryKey!] ?? '')}` : ''}`} renderInput={params => <TextField {...params} label={field.label} required />} />
    </>
  )
}

function isOptionalField(key: string) {
  return ['description', 'email', 'address', 'identityReference', 'endDate', 'imageUrl'].includes(key)
}

function fieldHelp(field: Field) {
  const hints: Record<string, string> = {
    fullName: 'Nom complet tel qu’il apparaîtra dans les dossiers.',
    phone: 'Numéro de contact principal, idéalement au format +221.',
    email: 'Optionnel, utile pour les échanges formels.',
    address: 'Adresse libre, quartier ou indication complémentaire.',
    ownerId: 'Sélectionnez le propriétaire rattaché à ce bien.',
    propertyId: 'Sélectionnez le bien auquel cette unité appartient.',
    tenantId: 'Sélectionnez le locataire principal du contrat.',
    unitId: 'Sélectionnez l’unité concernée par le bail.',
    name: 'Libellé lisible utilisé dans les listes et détails.',
    city: 'Ville ou localité du bien.',
    imageUrl: 'Lien d’image utilisé pour valoriser le bien sur le portail.',
    monthlyRent: 'Montant mensuel en XOF, sans décimales.',
    depositAmount: 'Montant de la caution en XOF.',
    dueDay: 'Jour du mois attendu pour le règlement du loyer.',
    startDate: 'Date de début du bail.',
    endDate: 'Optionnel si le bail n’a pas encore de date de fin.',
  }
  return hints[field.key] ?? (isOptionalField(field.key) ? 'Champ optionnel.' : 'Champ requis pour finaliser le dossier.')
}

function fieldSection(field: Field) {
  if (['ownerId', 'propertyId', 'tenantId', 'unitId'].includes(field.key)) return 'Rattachement'
  if (['monthlyRent', 'depositAmount', 'dueDay', 'startDate', 'endDate'].includes(field.key)) return 'Conditions'
  if (['type', 'status'].includes(field.key)) return 'Statut'
  return 'Informations'
}

function FormField({ field, selected, createEndpoint }: { field: Field; selected: Entity | null; createEndpoint?: string }) {
  const defaultValue = String(selected?.[field.key] ?? '')
  const required = !isOptionalField(field.key)
  if (field.lookup) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-4">
        <LookupField field={field} defaultValue={defaultValue} disabled={Boolean(selected && createEndpoint && field.key === 'propertyId')} />
        <p className="mt-2 text-xs text-slate-500">{fieldHelp(field)}</p>
      </div>
    )
  }
  if (field.options) {
    return (
      <TextField select name={field.key} label={field.label} defaultValue={String(selected?.[field.key] ?? field.options[0])} helperText={fieldHelp(field)} fullWidth>
        {field.options.map(option => <MenuItem key={option} value={option}>{displayLabel[option] ?? option}</MenuItem>)}
      </TextField>
    )
  }
  return <TextField name={field.key} label={field.label} type={field.type ?? 'text'} defaultValue={defaultValue} required={required} helperText={fieldHelp(field)} fullWidth multiline={field.key === 'description'} minRows={field.key === 'description' ? 3 : undefined} />
}

function ModalFormFields({ fields, selected, createEndpoint }: { fields: Field[]; selected: Entity | null; createEndpoint?: string }) {
  const grouped = fields.reduce<Record<string, Field[]>>((acc, field) => {
    const section = fieldSection(field)
    acc[section] = [...(acc[section] ?? []), field]
    return acc
  }, {})
  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([section, sectionFields]) => (
        <section key={section} className="rounded-[1.5rem] border border-slate-100 bg-slate-50/70 p-4">
          <div className="mb-4">
            <h4 className="text-sm font-black uppercase tracking-[0.18em] text-blue-700">{section}</h4>
            <p className="mt-1 text-xs text-slate-500">Renseignez les informations nécessaires puis enregistrez.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {sectionFields.map(field => (
              <div key={field.key} className={field.key === 'description' || field.key === 'imageUrl' || field.lookup ? 'md:col-span-2' : undefined}>
                <FormField field={field} selected={selected} createEndpoint={createEndpoint} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function ResourcePage({ title, endpoint, createEndpoint, fields, columns, allowEdit = true, allowDelete = true, allowTerminate = false, cardView = false, personCardView = false, detailBasePath }: { title: string; endpoint: string; createEndpoint?: string; fields: Field[]; columns: [string, string][]; allowEdit?: boolean; allowDelete?: boolean; allowTerminate?: boolean; cardView?: boolean; personCardView?: boolean; detailBasePath?: string }) {
  const { rows, loading, error, setError, load } = usePage(endpoint)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Entity | null>(null)
  const navigate = useNavigate()
  const writable = canWrite()
  const canRemove = allowDelete && canDelete()
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const raw = Object.fromEntries(new FormData(event.currentTarget))
    const body: Record<string, unknown> = {}
    for (const field of fields) if (!(createEndpoint && field.key === 'propertyId')) body[field.key] = field.type === 'number' ? Number(raw[field.key]) : raw[field.key] || null
    try {
      let url = endpoint
      if (!selected && createEndpoint) url = createEndpoint.replace('{propertyId}', String(raw.propertyId))
      else if (selected) url = `${endpoint}/${selected.id}`
      await api(url, { method: selected ? 'PUT' : 'POST', body: JSON.stringify(body) })
      setOpen(false)
      setSelected(null)
      load()
    } catch (e) {
      setError((e as Error).message)
    }
  }
  async function terminate(row: Entity) {
    const date = prompt('Date de fin du bail (AAAA-MM-JJ)', new Date().toISOString().slice(0, 10))
    if (!date) return
    try { await api(`${endpoint}/${row.id}/terminate?date=${encodeURIComponent(date)}`, { method: 'POST' }); load() } catch (e) { setError((e as Error).message) }
  }
  return (
    <>
      <PageTitle title={title} subtitle="Gestion rapide, filtrée par organisation connectée." action={writable ? <Button variant="contained" onClick={() => { setSelected(null); setOpen(true) }}>Ajouter</Button> : undefined} />
      {error && <Alert severity="error" className="mb-6">{error}</Alert>}
      {cardView ? (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {loading && Array.from({ length: 6 }).map((_, index) => <div key={index} className="rounded-[2rem] bg-white p-4 shadow-xl shadow-slate-200/70"><Skeleton variant="rounded" height={180} /><Skeleton height={42} /><Skeleton height={24} /></div>)}
          {!loading && rows.map(row => <article key={row.id} className="overflow-hidden rounded-[2rem] border border-white bg-white shadow-xl shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-2xl">
            <div className="relative h-52 bg-slate-200">
              <img src={propertyImage(row)} alt={String(row.name ?? 'Bien immobilier')} className="h-full w-full object-cover" loading="lazy" />
              <div className="absolute left-4 top-4 flex gap-2"><StatusBadge value={row.type} /><StatusBadge value={row.status} /></div>
            </div>
            <div className="p-5">
              <h3 className="text-xl font-black text-slate-950">{String(row.name ?? '')}</h3>
              <p className="mt-1 text-sm font-semibold text-blue-700">{String(row.city ?? '')}</p>
              <p className="mt-3 line-clamp-2 text-sm text-slate-500">{String(row.description ?? row.address ?? '')}</p>
              <p className="mt-4 text-sm text-slate-600">{String(row.address ?? '')}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {detailBasePath && <Button size="small" variant="contained" onClick={() => navigate(`${detailBasePath}/${row.id}`)}>Ouvrir</Button>}
                {writable && allowEdit && <Button size="small" variant="outlined" onClick={() => { setSelected(row); setOpen(true) }}>Modifier</Button>}
                {canRemove && <Button size="small" color="error" onClick={async () => { if (confirm('Confirmer la suppression ?')) { await api(`${endpoint}/${row.id}`, { method: 'DELETE' }); load() } }}>Supprimer</Button>}
              </div>
            </div>
          </article>)}
        </section>
      ) : personCardView ? (
        <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {loading && Array.from({ length: 6 }).map((_, index) => <div key={index} className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200/70"><Skeleton height={56} /><Skeleton height={28} /><Skeleton height={28} /></div>)}
          {!loading && rows.map(row => <article key={row.id} className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-2xl">
            <div className="flex items-start gap-4">
              <PersonAvatar name={row.fullName} />
              <div className="min-w-0">
                <h3 className="truncate text-xl font-black text-slate-950">{String(row.fullName ?? '')}</h3>
                <p className="mt-1 text-sm font-semibold text-blue-700">{String(row.phone ?? '')}</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3">
              <InfoLine label="Email" value={row.email} />
              <InfoLine label="Adresse" value={row.address} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {detailBasePath && <Button size="small" variant="contained" onClick={() => navigate(`${detailBasePath}/${row.id}`)}>Voir détail</Button>}
              {writable && allowEdit && <Button size="small" variant="outlined" onClick={() => { setSelected(row); setOpen(true) }}>Modifier</Button>}
              {canRemove && <Button size="small" color="error" onClick={async () => { if (confirm('Confirmer la suppression ?')) { await api(`${endpoint}/${row.id}`, { method: 'DELETE' }); load() } }}>Supprimer</Button>}
            </div>
          </article>)}
        </section>
      ) : (
        <section className="overflow-hidden rounded-[2rem] border border-white bg-white/85 shadow-xl shadow-slate-200/70">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/80">{loading ? null : <tr>{columns.map(([, label]) => <th key={label} className="px-5 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">{label}</th>)}<th className="px-5 py-4 text-left text-xs font-black uppercase tracking-[0.18em] text-slate-500">Actions</th></tr>}</thead>
              <tbody className="divide-y divide-slate-100">
                {loading && Array.from({ length: 4 }).map((_, index) => <tr key={index}><td className="px-5 py-4" colSpan={columns.length + 1}><Skeleton height={32} /></td></tr>)}
                {!loading && rows.map(row => <tr key={row.id} className="hover:bg-slate-50/70">{columns.map(([key]) => <td key={key} className="px-5 py-4 text-sm text-slate-700">{['status', 'type'].includes(key) ? <StatusBadge value={row[key]} /> : String(row[key] ?? '')}</td>)}<td className="space-x-2 px-5 py-4">{detailBasePath && <Button size="small" variant="outlined" onClick={() => navigate(`${detailBasePath}/${row.id}`)}>Détail</Button>}{writable && allowEdit && <Button size="small" onClick={() => { setSelected(row); setOpen(true) }}>Modifier</Button>}{canRemove && <Button size="small" color="error" onClick={async () => { if (confirm('Confirmer la suppression ?')) { await api(`${endpoint}/${row.id}`, { method: 'DELETE' }); load() } }}>Supprimer</Button>}{writable && allowTerminate && row.status === 'ACTIVE' && <Button size="small" color="warning" onClick={() => terminate(row)}>Terminer</Button>}</td></tr>)}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {!loading && rows.length === 0 && <div className="mt-6"><EmptyState label={`Ajoutez un premier élément dans ${title.toLowerCase()}.`} /></div>}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <form onSubmit={submit}>
          <DialogTitle className="border-b border-slate-100 bg-gradient-to-br from-blue-50 to-white px-7 py-6">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-700">{selected ? 'Mise à jour' : 'Nouveau dossier'}</p>
            <h3 className="mt-2 text-2xl font-black text-slate-950">{selected ? 'Modifier' : 'Créer'} {title.toLowerCase()}</h3>
            <p className="mt-2 text-sm font-normal text-slate-500">Les champs obligatoires sont marqués automatiquement. Les données seront rattachées à votre organisation.</p>
          </DialogTitle>
          <DialogContent className="bg-white px-7 py-6">
            <ModalFormFields fields={fields} selected={selected} createEndpoint={createEndpoint} />
          </DialogContent>
          <DialogActions className="border-t border-slate-100 bg-slate-50 px-7 py-5">
            <Button onClick={() => setOpen(false)} variant="outlined">Annuler</Button>
            <Button type="submit" variant="contained">{selected ? 'Enregistrer les modifications' : 'Créer le dossier'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}
