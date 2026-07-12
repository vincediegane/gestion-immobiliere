import { Alert, Button, Skeleton } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import { xof } from '../api'
import { canWrite } from '../authz'
import { useEntities, useEntity } from '../hooks/useApiData'
import { propertyImage } from '../presentation'
import { EmptyState, InfoLine, MetricCard, PageTitle, PersonAvatar, StatusBadge } from '../components/ui'

export function PropertyDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { row: property, loading, error } = useEntity(`/api/properties/${id}`)
  const owners = useEntities('/api/owners')
  const units = useEntities(`/api/properties/${id}/units`)
  const leases = useEntities('/api/leases')
  const tenants = useEntities('/api/tenants')
  const propertyLeases = leases.filter(lease => units.some(unit => unit.id === lease.unitId))
  const activeLeases = propertyLeases.filter(lease => lease.status === 'ACTIVE')
  const occupiedUnits = units.filter(unit => unit.status === 'OCCUPIED').length
  const availableUnits = units.filter(unit => unit.status === 'AVAILABLE').length
  const owner = owners.find(owner => owner.id === property?.ownerId)
  function activeLeaseFor(unitId: string) { return activeLeases.find(lease => lease.unitId === unitId) }
  function tenantFor(tenantId: unknown) { return tenants.find(tenant => tenant.id === tenantId) }
  return (
    <>
      <PageTitle title={property ? String(property.name) : 'Détail du bien'} subtitle="Vue complète du bien, de ses unités et de l'occupation." action={<Button variant="outlined" onClick={() => navigate('/properties')}>Retour aux biens</Button>} />
      {error && <Alert severity="error" className="mb-6">{error}</Alert>}
      {loading && <Skeleton variant="rounded" height={360} />}
      {property && <>
        <section className="overflow-hidden rounded-[2rem] border border-white bg-white shadow-2xl shadow-slate-200">
          <div className="grid lg:grid-cols-[1.2fr_0.8fr]">
            <img src={propertyImage(property)} alt={String(property.name)} className="h-80 w-full object-cover lg:h-full" />
            <div className="p-7">
              <div className="flex flex-wrap gap-2"><StatusBadge value={property.type} /><StatusBadge value={property.status} /></div>
              <h3 className="mt-5 text-3xl font-black text-slate-950">{String(property.name)}</h3>
              <p className="mt-2 text-slate-500">{String(property.description ?? '')}</p>
              <div className="mt-6 grid gap-3">
                <InfoLine label="Adresse" value={property.address} />
                <InfoLine label="Ville" value={property.city} />
                <InfoLine label="Propriétaire" value={owner?.fullName ?? 'Propriétaire rattaché'} />
              </div>
            </div>
          </div>
        </section>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <MetricCard label="Unités" value={units.length} hint="Lots du bien" />
          <MetricCard label="Occupées" value={occupiedUnits} hint="Selon statut unité" />
          <MetricCard label="Disponibles" value={availableUnits} hint="Prêtes à louer" />
          <MetricCard label="Baux actifs" value={activeLeases.length} hint="Occupation contractuelle" />
        </div>
        <section className="mt-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div><h3 className="text-2xl font-black text-slate-950">Unités du bien</h3><p className="text-slate-500">Chaque unité avec locataire, bail actif et loyer connu.</p></div>
            {canWrite() && <Button variant="contained" onClick={() => navigate('/units')}>Gérer les unités</Button>}
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {units.map(unit => {
              const lease = activeLeaseFor(unit.id)
              const tenant = tenantFor(lease?.tenantId)
              const isAvailable = unit.status === 'AVAILABLE'
              return <article key={unit.id} className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70">
                <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-blue-700">{String(unit.type)}</p><h4 className="mt-2 text-xl font-black text-slate-950">{String(unit.name)}</h4></div><StatusBadge value={unit.status} /></div>
                <p className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${isAvailable ? 'bg-blue-50 text-blue-700' : 'bg-sky-50 text-sky-700'}`}>{isAvailable ? 'Cette unité est disponible à la location.' : 'Cette unité n’est pas disponible actuellement.'}</p>
                <p className="mt-3 text-sm text-slate-500">{String(unit.description ?? 'Aucune description')}</p>
                <div className="mt-5 grid gap-3">
                  <InfoLine label="Loyer théorique" value={xof(Number(unit.monthlyRent ?? 0))} />
                  <InfoLine label="Locataire actif" value={tenant?.fullName ?? 'Libre / non rattaché'} />
                  <InfoLine label="Bail actif" value={lease ? `${String(lease.startDate)} - ${xof(Number(lease.monthlyRent))}` : 'Aucun bail actif'} />
                </div>
              </article>
            })}
          </div>
          {units.length === 0 && <EmptyState label="Aucune unité n'est encore rattachée à ce bien." />}
        </section>
      </>}
    </>
  )
}

export function OwnerDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { row: owner, loading, error } = useEntity(`/api/owners/${id}`)
  const properties = useEntities(`/api/owners/${id}/properties`)
  const units = useEntities('/api/units')
  return (
    <>
      <PageTitle title={owner ? String(owner.fullName) : 'Détail propriétaire'} subtitle="Fiche portefeuille propriétaire." action={<Button variant="outlined" onClick={() => navigate('/owners')}>Retour aux propriétaires</Button>} />
      {error && <Alert severity="error" className="mb-6">{error}</Alert>}
      {loading && <Skeleton variant="rounded" height={260} />}
      {owner && <>
        <section className="rounded-[2rem] border border-white bg-white/90 p-7 shadow-xl shadow-slate-200/70">
          <div className="flex flex-col gap-5 md:flex-row md:items-center"><PersonAvatar name={owner.fullName} /><div><h3 className="text-3xl font-black text-slate-950">{String(owner.fullName)}</h3><p className="mt-1 text-blue-700">{String(owner.phone)}</p></div></div>
          <div className="mt-6 grid gap-3 md:grid-cols-2"><InfoLine label="Email" value={owner.email} /><InfoLine label="Adresse" value={owner.address} /></div>
        </section>
        <div className="mt-6 grid gap-4 sm:grid-cols-3"><MetricCard label="Biens" value={properties.length} /><MetricCard label="Unités" value={units.filter(unit => properties.some(property => property.id === unit.propertyId)).length} /><MetricCard label="Ville principale" value={properties[0]?.city ?? 'Non renseigné'} /></div>
        <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {properties.map(property => <article key={property.id} className="overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70"><img src={propertyImage(property)} alt={String(property.name)} className="h-44 w-full object-cover" /><div className="p-5"><div className="flex gap-2"><StatusBadge value={property.type} /><StatusBadge value={property.status} /></div><h4 className="mt-4 text-xl font-black text-slate-950">{String(property.name)}</h4><p className="mt-1 text-sm text-slate-500">{String(property.address)}</p><Button className="mt-4" variant="outlined" onClick={() => navigate(`/properties/${property.id}`)}>Voir le bien</Button></div></article>)}
        </section>
      </>}
    </>
  )
}

export function TenantDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { row: tenant, loading, error } = useEntity(`/api/tenants/${id}`)
  const leases = useEntities('/api/leases').filter(lease => lease.tenantId === id)
  const charges = useEntities('/api/rent-charges').filter(charge => leases.some(lease => lease.id === charge.leaseId))
  const unpaid = charges.reduce((sum, charge) => sum + Number(charge.balance ?? 0), 0)
  return (
    <>
      <PageTitle title={tenant ? String(tenant.fullName) : 'Détail locataire'} subtitle="Situation locataire, baux et solde." action={<Button variant="outlined" onClick={() => navigate('/tenants')}>Retour aux locataires</Button>} />
      {error && <Alert severity="error" className="mb-6">{error}</Alert>}
      {loading && <Skeleton variant="rounded" height={260} />}
      {tenant && <>
        <section className="rounded-[2rem] border border-white bg-white/90 p-7 shadow-xl shadow-slate-200/70">
          <div className="flex flex-col gap-5 md:flex-row md:items-center"><PersonAvatar name={tenant.fullName} /><div><h3 className="text-3xl font-black text-slate-950">{String(tenant.fullName)}</h3><p className="mt-1 text-blue-700">{String(tenant.phone)}</p></div></div>
          <div className="mt-6 grid gap-3 md:grid-cols-3"><InfoLine label="Email" value={tenant.email} /><InfoLine label="Adresse" value={tenant.address} /><InfoLine label="Pièce" value={tenant.identityReference} /></div>
        </section>
        <div className="mt-6 grid gap-4 sm:grid-cols-3"><MetricCard label="Baux" value={leases.length} /><MetricCard label="Échéances" value={charges.length} /><MetricCard label="Solde restant" value={xof(unpaid)} /></div>
        <section className="mt-8 grid gap-5 md:grid-cols-2">
          {leases.map(lease => <article key={lease.id} className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70"><div className="flex items-start justify-between"><h4 className="text-xl font-black text-slate-950">Bail du {String(lease.startDate)}</h4><StatusBadge value={lease.status} /></div><div className="mt-5 grid gap-3 md:grid-cols-2"><InfoLine label="Loyer" value={xof(Number(lease.monthlyRent))} /><InfoLine label="Caution" value={xof(Number(lease.depositAmount))} /><InfoLine label="Jour échéance" value={lease.dueDay} /><InfoLine label="Fin" value={lease.endDate} /></div></article>)}
        </section>
      </>}
    </>
  )
}
