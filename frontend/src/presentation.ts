import type { Entity } from './types'

export const statusTone: Record<string, string> = {
  ACTIVE: 'bg-blue-50 text-blue-700 ring-blue-200',
  AVAILABLE: 'bg-blue-50 text-blue-700 ring-blue-200',
  PAID: 'bg-blue-50 text-blue-700 ring-blue-200',
  OCCUPIED: 'bg-sky-50 text-sky-700 ring-sky-200',
  DUE: 'bg-amber-50 text-amber-700 ring-amber-200',
  PARTIAL: 'bg-amber-50 text-amber-700 ring-amber-200',
  OVERDUE: 'bg-rose-50 text-rose-700 ring-rose-200',
  MAINTENANCE: 'bg-slate-100 text-slate-700 ring-slate-200',
  TERMINATED: 'bg-slate-100 text-slate-700 ring-slate-200',
  UPCOMING: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
}

export const displayLabel: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  PLATFORM_SUPERADMIN: 'Superadmin plateforme',
  ORG_ADMIN: 'Admin organisation',
  ADMIN: 'Admin',
  MANAGER: 'Gestionnaire',
  GESTIONNAIRE: 'Gestionnaire',
  OWNER: 'Propriétaire',
  TENANT: 'Locataire',
  AVAILABLE: 'Disponible',
  OCCUPIED: 'Occupé',
  MAINTENANCE: 'Maintenance',
  TERMINATED: 'Terminé',
  UPCOMING: 'À venir',
  DUE: 'À payer',
  PARTIAL: 'Partiel',
  PAID: 'Payé',
  OVERDUE: 'En retard',
  APARTMENT_BUILDING: 'Immeuble',
  HOUSE: 'Maison',
  VILLA: 'Villa',
  COMMERCIAL: 'Commercial',
  LAND: 'Terrain',
  APARTMENT: 'Appartement',
  ROOM: 'Chambre',
  SHOP: 'Magasin',
  OFFICE: 'Bureau',
}

export function percent(value: number, total: number) {
  if (!total || total <= 0) return 0
  return Math.min(100, Math.round((value / total) * 100))
}

export function propertyImage(row: Entity) {
  const imageUrl = String(row.imageUrl ?? '')
  if (imageUrl) return imageUrl
  const fallback: Record<string, string> = {
    APARTMENT_BUILDING: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    HOUSE: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80',
    VILLA: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    COMMERCIAL: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
    LAND: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
  }
  return fallback[String(row.type)] ?? fallback.APARTMENT_BUILDING
}
