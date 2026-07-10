import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Alert, Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Skeleton, TextField } from '@mui/material'
import { api } from '../api'
import { useEntities, usePage } from '../hooks/useApiData'
import { EmptyState, InfoLine, PageTitle, PersonAvatar, StatusBadge } from '../components/ui'
import { displayLabel } from '../presentation'
import type { Entity } from '../types'

const roles = ['ORG_ADMIN', 'MANAGER', 'OWNER', 'TENANT']

function canManageUsers() {
  const role = sessionStorage.getItem('real-estate-user-role')
  return ['PLATFORM_SUPERADMIN', 'ORG_ADMIN', 'ADMIN'].includes(role ?? '')
}

export function UsersPage() {
  const { rows, loading, error, setError, load } = usePage('/api/users')
  const owners = useEntities('/api/owners')
  const tenants = useEntities('/api/tenants')
  const [open, setOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [selected, setSelected] = useState<Entity | null>(null)
  const [role, setRole] = useState('MANAGER')
  const [ownerProfile, setOwnerProfile] = useState<Entity | null>(null)
  const [tenantProfile, setTenantProfile] = useState<Entity | null>(null)
  const ownerNames = useMemo(() => new Map(owners.map(owner => [owner.id, owner.fullName])), [owners])
  const tenantNames = useMemo(() => new Map(tenants.map(tenant => [tenant.id, tenant.fullName])), [tenants])
  const allowed = canManageUsers()

  useEffect(() => {
    setRole(String(selected?.role ?? 'MANAGER'))
    setOwnerProfile(owners.find(owner => owner.id === selected?.ownerId) ?? null)
    setTenantProfile(tenants.find(tenant => tenant.id === selected?.tenantId) ?? null)
  }, [selected, owners, tenants])

  function openEditor(user: Entity | null) {
    setSelected(user)
    setOpen(true)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const raw = Object.fromEntries(new FormData(event.currentTarget))
    const body = {
      fullName: String(raw.fullName ?? '').trim(),
      email: String(raw.email ?? '').trim(),
      password: String(raw.password ?? ''),
      role,
      ownerId: role === 'OWNER' ? ownerProfile?.id : null,
      tenantId: role === 'TENANT' ? tenantProfile?.id : null,
    }
    try {
      if (selected) {
        await api(`/api/users/${selected.id}`, {
          method: 'PUT',
          body: JSON.stringify({ fullName: body.fullName, role: body.role, ownerId: body.ownerId, tenantId: body.tenantId }),
        })
      } else {
        await api('/api/users', { method: 'POST', body: JSON.stringify(body) })
      }
      setOpen(false)
      setSelected(null)
      load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const raw = Object.fromEntries(new FormData(event.currentTarget))
    try {
      await api(`/api/users/${selected.id}/password`, {
        method: 'PUT',
        body: JSON.stringify({ password: raw.password }),
      })
      setPasswordOpen(false)
      setSelected(null)
      load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function toggleStatus(user: Entity) {
    const active = user.status === 'ACTIVE'
    try {
      await api(`/api/users/${user.id}/${active ? 'deactivate' : 'activate'}`, { method: 'POST' })
      load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  if (!allowed) {
    return <Alert severity="warning">La gestion des utilisateurs est réservée aux administrateurs.</Alert>
  }

  return (
    <>
      <PageTitle
        title="Utilisateurs"
        subtitle="Administrez les comptes de votre organisation, les rôles et les accès."
        action={<Button variant="contained" onClick={() => openEditor(null)}>Ajouter un compte</Button>}
      />
      {error && <Alert severity="error" className="mb-6">{error}</Alert>}
      <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {loading && Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200/70">
            <Skeleton height={56} /><Skeleton height={28} /><Skeleton height={28} />
          </div>
        ))}
        {!loading && rows.map(user => (
          <article key={user.id} className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-xl shadow-slate-200/70">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <PersonAvatar name={user.fullName} />
                <div className="min-w-0">
                  <h3 className="truncate text-xl font-black text-slate-950">{String(user.fullName ?? '')}</h3>
                  <p className="mt-1 truncate text-sm font-semibold text-blue-700">{String(user.email ?? '')}</p>
                </div>
              </div>
              <StatusBadge value={user.status} />
            </div>
            <div className="mt-5 grid gap-3">
              <InfoLine label="Rôle" value={displayLabel[String(user.role)] ?? user.role} />
              <InfoLine label="Rattachement propriétaire" value={user.ownerId ? ownerNames.get(String(user.ownerId)) ?? 'Compte propriétaire' : 'Non rattaché'} />
              <InfoLine label="Rattachement locataire" value={user.tenantId ? tenantNames.get(String(user.tenantId)) ?? 'Compte locataire' : 'Non rattaché'} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button size="small" variant="outlined" onClick={() => openEditor(user)}>Modifier</Button>
              <Button size="small" variant="outlined" onClick={() => { setSelected(user); setPasswordOpen(true) }}>Mot de passe</Button>
              <Button size="small" color={user.status === 'ACTIVE' ? 'warning' : 'success'} onClick={() => toggleStatus(user)}>
                {user.status === 'ACTIVE' ? 'Désactiver' : 'Activer'}
              </Button>
            </div>
          </article>
        ))}
      </section>
      {!loading && rows.length === 0 && <div className="mt-6"><EmptyState label="Ajoutez un premier utilisateur pour votre organisation." /></div>}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <form onSubmit={submit}>
          <DialogTitle className="border-b border-slate-100 bg-gradient-to-br from-blue-50 to-white px-7 py-6">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-700">{selected ? 'Mise à jour' : 'Nouveau compte'}</p>
            <h3 className="mt-2 text-2xl font-black text-slate-950">{selected ? 'Modifier un utilisateur' : 'Créer un utilisateur'}</h3>
          </DialogTitle>
          <DialogContent className="space-y-4 bg-white px-7 py-6">
            <TextField name="fullName" label="Nom complet" defaultValue={String(selected?.fullName ?? '')} required fullWidth />
            <TextField name="email" label="Email" type="email" defaultValue={String(selected?.email ?? '')} required fullWidth disabled={Boolean(selected)} />
            {!selected && <TextField name="password" label="Mot de passe initial" type="password" required fullWidth helperText="Minimum 8 caractères." />}
            <TextField select name="role" label="Rôle" value={role} onChange={event => { setRole(event.target.value); setOwnerProfile(null); setTenantProfile(null) }} required fullWidth helperText="Le rôle détermine les écrans et les données visibles.">
              {roles.map(item => <MenuItem key={item} value={item}>{displayLabel[item] ?? item}</MenuItem>)}
            </TextField>
            {role === 'OWNER' && (
              <Autocomplete
                options={owners}
                value={ownerProfile}
                onChange={(_, next) => setOwnerProfile(next)}
                getOptionLabel={owner => `${String(owner.fullName ?? '')} - ${String(owner.phone ?? '')}`}
                renderInput={params => <TextField {...params} label="Propriétaire rattaché" required helperText="Ce compte ne verra que le portefeuille de ce propriétaire." />}
              />
            )}
            {role === 'TENANT' && (
              <Autocomplete
                options={tenants}
                value={tenantProfile}
                onChange={(_, next) => setTenantProfile(next)}
                getOptionLabel={tenant => `${String(tenant.fullName ?? '')} - ${String(tenant.phone ?? '')}`}
                renderInput={params => <TextField {...params} label="Locataire rattaché" required helperText="Ce compte accédera à son espace locataire uniquement." />}
              />
            )}
          </DialogContent>
          <DialogActions className="border-t border-slate-100 bg-slate-50 px-7 py-5">
            <Button onClick={() => setOpen(false)} variant="outlined">Annuler</Button>
            <Button type="submit" variant="contained">{selected ? 'Enregistrer' : 'Créer le compte'}</Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={passwordOpen} onClose={() => setPasswordOpen(false)} fullWidth maxWidth="sm">
        <form onSubmit={submitPassword}>
          <DialogTitle>Changer le mot de passe</DialogTitle>
          <DialogContent className="bg-white px-7 py-6">
            <TextField name="password" label="Nouveau mot de passe" type="password" required fullWidth helperText="Minimum 8 caractères." />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPasswordOpen(false)} variant="outlined">Annuler</Button>
            <Button type="submit" variant="contained">Mettre à jour</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}
