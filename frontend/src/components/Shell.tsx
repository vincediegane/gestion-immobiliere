import { useState, type ReactNode } from 'react'
import { Button } from '@mui/material'
import { NavLink, useNavigate } from 'react-router-dom'
import { session } from '../api'

const nav = [
  ['/dashboard', 'Tableau de bord', 'Pilotage'],
  ['/users', 'Utilisateurs', 'Accès'],
  ['/owners', 'Propriétaires', 'Portefeuille'],
  ['/properties', 'Biens', 'Patrimoine'],
  ['/units', 'Unités', 'Lots'],
  ['/tenants', 'Locataires', 'Contacts'],
  ['/leases', 'Baux', 'Contrats'],
  ['/documents', 'Documents', 'Contrats'],
  ['/billing', 'Loyers', 'Encaissements'],
]

function visibleNav() {
  const role = session.role()
  if (role === 'TENANT') return nav.filter(([to]) => ['/dashboard', '/leases', '/documents', '/billing'].includes(to))
  if (role === 'OWNER') return nav.filter(([to]) => !['/owners'].includes(to))
  if (!['PLATFORM_SUPERADMIN', 'ORG_ADMIN', 'ADMIN'].includes(role ?? '')) return nav.filter(([to]) => to !== '/users')
  return nav
}

export function Shell({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const menu = (
    <nav className="space-y-2">
      {visibleNav().map(([to, label, hint]) => (
        <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `block rounded-2xl px-4 py-3 transition ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-200/80' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'}`}>
          <span className="block font-semibold">{label}</span>
          <span className="text-xs opacity-60">{hint}</span>
        </NavLink>
      ))}
    </nav>
  )
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-blue-100 bg-white/90 p-6 text-slate-950 shadow-2xl shadow-slate-200/70 backdrop-blur-xl lg:flex">
        <div className="shrink-0 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-500 p-5 text-white shadow-xl shadow-blue-100">
          <p className="text-xs uppercase tracking-[0.28em] text-blue-100">Pilotage immobilier</p>
          <h1 className="mt-3 text-xl font-black">Gestion Immobilière</h1>
        </div>
        <div className="mt-8 min-h-0 flex-1 overflow-y-auto pr-1">{menu}</div>
        <footer className="mt-6 shrink-0 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm text-slate-600">
          <p className="font-bold text-slate-950">Espace privé</p>
          <p className="mt-1 text-xs">Chaque organisation ne voit que son portefeuille.</p>
          <p className="mt-3 border-t border-blue-100 pt-3 text-xs font-semibold text-blue-700">Version démo client</p>
        </footer>
      </aside>
      {mobileOpen && <button aria-label="Fermer le menu" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white p-6 text-slate-950 shadow-2xl transition lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex shrink-0 items-center justify-between">
          <strong>Menu</strong>
          <button className="rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-700" onClick={() => setMobileOpen(false)}>Fermer</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">{menu}</div>
        <footer className="mt-6 shrink-0 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm text-slate-600">
          <p className="font-bold text-slate-950">Espace privé</p>
          <p className="mt-1 text-xs">Portefeuille isolé par organisation.</p>
        </footer>
      </aside>
      <header className="sticky top-0 z-20 border-b border-white/70 bg-white/75 backdrop-blur-xl lg:ml-72">
        <div className="flex items-center justify-between px-4 py-4 sm:px-8">
          <button className="rounded-2xl border border-slate-200 bg-white px-4 py-2 font-semibold lg:hidden" onClick={() => setMobileOpen(true)}>Menu</button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-700">Africa/Dakar</p>
            <p className="text-sm text-slate-500">Bonjour {session.fullName() ?? 'Gestionnaire'}</p>
          </div>
          <Button variant="outlined" onClick={() => { session.clear(); navigate('/login') }}>Déconnexion</Button>
        </div>
      </header>
      <main className="px-4 py-8 sm:px-8 lg:ml-72">{children}</main>
    </div>
  )
}
