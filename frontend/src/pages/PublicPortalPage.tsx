import { useEffect, useState } from 'react'
import { Alert, Button, Skeleton } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { api, xof } from '../api'
import { MetricCard, StatusBadge } from '../components/ui'
import { displayLabel, propertyImage } from '../presentation'
import type { Entity } from '../types'

export function PublicPortalPage() {
  const [properties, setProperties] = useState<Entity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    api<Entity[]>('/api/public/properties')
      .then(setProperties)
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [])
  const availableUnits = properties.flatMap(property => (property.units as Entity[] | undefined) ?? []).filter(unit => unit.status === 'AVAILABLE')
  return (
    <main className="min-h-screen bg-[#f6f8fb] text-slate-950">
      <header className="sticky top-0 z-30 border-b border-white/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-blue-700">Portail immobilier</p>
            <h1 className="text-xl font-black">Gestion Immobilière Sénégal</h1>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-bold text-slate-600 md:flex">
            <a href="#biens">Biens</a>
            <a href="#services">Services</a>
            <a href="#process">Process</a>
          </nav>
          <div className="flex gap-2"><Button variant="contained" onClick={() => navigate('/login')}>Connexion gestionnaire</Button></div>
        </div>
      </header>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-black uppercase tracking-[0.22em] text-blue-700 ring-1 ring-blue-100">Location au Sénégal</p>
          <h2 className="mt-6 max-w-4xl text-5xl font-black leading-tight tracking-tight md:text-7xl">Un portail clair pour trouver le bon bien, sans friction.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">Présentez appartements, villas, immeubles et locaux commerciaux avec images, unités disponibles, loyers et informations essentielles. Les visiteurs voient le catalogue; les gestionnaires gardent le pilotage complet dans l’espace sécurisé.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="large" variant="contained" href="#biens">Voir les biens disponibles</Button>
            <Button size="large" variant="outlined" onClick={() => navigate('/login')}>Accès admin</Button>
          </div>
          <div className="mt-10 grid max-w-2xl gap-4 sm:grid-cols-3">
            <MetricCard label="Biens publiés" value={properties.length} />
            <MetricCard label="Unités disponibles" value={availableUnits.length} />
            <MetricCard label="Ville" value="Dakar" />
          </div>
        </div>
        <div className="relative">
          <div className="absolute -left-6 top-10 hidden rounded-3xl bg-white p-5 shadow-2xl shadow-slate-200 lg:block">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Disponibilité</p>
            <p className="mt-2 text-3xl font-black text-blue-700">{availableUnits.length}</p>
            <p className="text-sm text-slate-500">unités ouvertes à la visite</p>
          </div>
          <div className="overflow-hidden rounded-[2.5rem] border border-white bg-white p-3 shadow-2xl shadow-slate-200">
            <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80" alt="Résidence moderne" className="h-[34rem] w-full rounded-[2rem] object-cover" />
          </div>
        </div>
      </section>
      <section id="services" className="mx-auto max-w-7xl px-5 pb-16">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['Catalogue qualifié', 'Chaque bien affiche ses images, son adresse, son type et ses unités.'],
            ['Disponibilité lisible', 'Les visiteurs distinguent immédiatement les lots disponibles, occupés ou en maintenance.'],
            ['Gestion protégée', 'Les données financières, baux, paiements et documents restent dans l’espace authentifié.'],
          ].map(([title, text]) => (
            <article key={title} className="rounded-[2rem] border border-white bg-white/90 p-7 shadow-xl shadow-slate-200/70">
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-blue-600 text-lg font-black text-white">{title[0]}</div>
              <h3 className="text-xl font-black">{title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="biens" className="mx-auto max-w-7xl px-5 pb-16">
        <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div><p className="text-sm font-black uppercase tracking-[0.24em] text-blue-700">Catalogue</p><h3 className="mt-2 text-4xl font-black">Biens et unités disponibles</h3><p className="mt-2 text-slate-600">Les unités disponibles sont mises en avant; les autres restent visibles pour comprendre le bien dans son ensemble.</p></div>
        </div>
        {error && <Alert severity="error" className="mb-6">{error}</Alert>}
        {loading && <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} variant="rounded" height={360} />)}</div>}
        {!loading && <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {properties.map(property => {
            const units = ((property.units as Entity[] | undefined) ?? [])
            const free = units.filter(unit => unit.status === 'AVAILABLE')
            return <article key={property.id} className="overflow-hidden rounded-[2rem] border border-white bg-white shadow-2xl shadow-slate-200/80">
              <img src={propertyImage(property)} alt={String(property.name)} className="h-56 w-full object-cover" />
              <div className="p-6">
                <div className="flex flex-wrap gap-2"><StatusBadge value={property.type} /><StatusBadge value={property.status} /></div>
                <h4 className="mt-4 text-2xl font-black">{String(property.name)}</h4>
                <p className="mt-2 text-sm text-slate-500">{String(property.address)} · {String(property.city)}</p>
                <p className="mt-3 line-clamp-2 text-sm text-slate-600">{String(property.description ?? '')}</p>
                <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-sm font-bold text-blue-700">{free.length} unité(s) disponible(s) sur {units.length}</p>
                  <div className="mt-4 space-y-3">
                    {units.map(unit => <div key={unit.id} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 shadow-sm">
                      <div><p className="font-bold">{String(unit.name)}</p><p className="text-xs text-slate-500">{displayLabel[String(unit.type)] ?? String(unit.type)} · {xof(Number(unit.monthlyRent ?? 0))}</p></div>
                      <StatusBadge value={unit.status} />
                    </div>)}
                  </div>
                </div>
              </div>
            </article>
          })}
        </div>}
      </section>
      <section id="process" className="mx-auto max-w-7xl px-5 pb-16">
        <div className="rounded-[2.5rem] bg-slate-950 p-8 text-white shadow-2xl shadow-slate-300 md:p-12">
          <p className="text-sm font-black uppercase tracking-[0.24em] text-blue-300">Parcours visiteur</p>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {[
              ['1', 'Explorer', 'Le visiteur consulte les biens publiés.'],
              ['2', 'Comparer', 'Il regarde les unités, loyers et statuts.'],
              ['3', 'Contacter', 'La prise de contact reste humaine pour le MVP.'],
              ['4', 'Gérer', 'Le gestionnaire finalise bail, paiements et documents côté privé.'],
            ].map(([step, title, text]) => (
              <article key={step} className="rounded-3xl bg-white/10 p-5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-500 font-black">{step}</span>
                <h3 className="mt-5 text-xl font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="rounded-[2.5rem] border border-white bg-white p-8 shadow-2xl shadow-slate-200 md:flex md:items-center md:justify-between md:p-10">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-blue-700">Espace privé</p>
            <h3 className="mt-2 text-3xl font-black">Vous êtes gestionnaire ou propriétaire ?</h3>
            <p className="mt-2 max-w-2xl text-slate-600">Connectez-vous pour gérer propriétaires, biens, unités, locataires, baux, paiements, quittances PDF et relances.</p>
          </div>
          <Button className="mt-6 md:mt-0" size="large" variant="contained" onClick={() => navigate('/login')}>Accéder au dashboard</Button>
        </div>
      </section>
    </main>
  )
}
