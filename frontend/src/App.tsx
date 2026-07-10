import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { session } from './api'
import { ResourcePage } from './components/resources/ResourcePage'
import { Shell } from './components/Shell'
import { BillingPage } from './pages/BillingPage'
import { DashboardPage } from './pages/DashboardPage'
import { OwnerDetailPage, PropertyDetailPage, TenantDetailPage } from './pages/detailPages'
import { DocumentsPage } from './pages/DocumentsPage'
import { LoginPage } from './pages/LoginPage'
import { PublicPortalPage } from './pages/PublicPortalPage'
import { UsersPage } from './pages/UsersPage'
import type { Lookup } from './types'

const ownerLookup: Lookup = { endpoint: '/api/owners', labelKey: 'fullName', secondaryKey: 'phone' }
const propertyLookup: Lookup = { endpoint: '/api/properties', labelKey: 'name', secondaryKey: 'city' }
const unitLookup: Lookup = { endpoint: '/api/units', labelKey: 'name', secondaryKey: 'type' }
const tenantLookup: Lookup = { endpoint: '/api/tenants', labelKey: 'fullName', secondaryKey: 'phone' }

function ProtectedApp() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/owners" element={<ResourcePage title="Propriétaires" endpoint="/api/owners" personCardView detailBasePath="/owners" fields={[{ key: 'fullName', label: 'Nom complet' }, { key: 'phone', label: 'Téléphone' }, { key: 'email', label: 'Email' }, { key: 'address', label: 'Adresse' }]} columns={[['fullName', 'Nom'], ['phone', 'Téléphone'], ['email', 'Email']]} />} />
        <Route path="/owners/:id" element={<OwnerDetailPage />} />
        <Route path="/properties" element={<ResourcePage title="Biens" endpoint="/api/properties" cardView detailBasePath="/properties" fields={[{ key: 'ownerId', label: 'Propriétaire', lookup: ownerLookup }, { key: 'name', label: 'Nom' }, { key: 'description', label: 'Description' }, { key: 'address', label: 'Adresse' }, { key: 'city', label: 'Ville' }, { key: 'imageUrl', label: 'URL image' }, { key: 'type', label: 'Type', options: ['APARTMENT_BUILDING', 'HOUSE', 'VILLA', 'COMMERCIAL', 'LAND'] }, { key: 'status', label: 'Statut', options: ['AVAILABLE', 'OCCUPIED', 'MAINTENANCE'] }]} columns={[['name', 'Nom'], ['city', 'Ville'], ['type', 'Type'], ['status', 'Statut']]} />} />
        <Route path="/properties/:id" element={<PropertyDetailPage />} />
        <Route path="/units" element={<ResourcePage title="Unités" endpoint="/api/units" createEndpoint="/api/properties/{propertyId}/units" fields={[{ key: 'propertyId', label: 'Bien', lookup: propertyLookup }, { key: 'name', label: 'Nom' }, { key: 'type', label: 'Type', options: ['APARTMENT', 'ROOM', 'SHOP', 'OFFICE'] }, { key: 'status', label: 'Statut', options: ['AVAILABLE', 'OCCUPIED', 'MAINTENANCE'] }, { key: 'description', label: 'Description' }, { key: 'monthlyRent', label: 'Loyer mensuel', type: 'number' }]} columns={[['name', 'Nom'], ['type', 'Type'], ['status', 'Statut'], ['monthlyRent', 'Loyer XOF']]} />} />
        <Route path="/tenants" element={<ResourcePage title="Locataires" endpoint="/api/tenants" personCardView detailBasePath="/tenants" fields={[{ key: 'fullName', label: 'Nom complet' }, { key: 'phone', label: 'Téléphone' }, { key: 'email', label: 'Email' }, { key: 'address', label: 'Adresse' }, { key: 'identityReference', label: 'Référence identité' }]} columns={[['fullName', 'Nom'], ['phone', 'Téléphone'], ['email', 'Email']]} />} />
        <Route path="/tenants/:id" element={<TenantDetailPage />} />
        <Route path="/leases" element={<ResourcePage title="Baux" endpoint="/api/leases" allowEdit={false} allowDelete={false} allowTerminate fields={[{ key: 'unitId', label: 'Unité', lookup: unitLookup }, { key: 'tenantId', label: 'Locataire', lookup: tenantLookup }, { key: 'startDate', label: 'Date début', type: 'date' }, { key: 'endDate', label: 'Date fin', type: 'date' }, { key: 'monthlyRent', label: 'Loyer', type: 'number' }, { key: 'depositAmount', label: 'Caution', type: 'number' }, { key: 'dueDay', label: 'Jour échéance', type: 'number' }]} columns={[['startDate', 'Début'], ['monthlyRent', 'Loyer XOF'], ['depositAmount', 'Caution'], ['status', 'Statut']]} />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/billing" element={<BillingPage />} />
        <Route path="*" element={<DashboardPage />} />
      </Routes>
    </Shell>
  )
}

export default function App() {
  return <BrowserRouter><Routes><Route path="/public" element={<PublicPortalPage />} /><Route path="/login" element={<LoginPage />} /><Route path="/*" element={session.token() ? <ProtectedApp /> : <PublicPortalPage />} /></Routes></BrowserRouter>
}

