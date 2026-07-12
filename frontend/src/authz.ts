import { session } from './api'

const writeRoles = ['PLATFORM_SUPERADMIN', 'ORG_ADMIN', 'MANAGER', 'ADMIN', 'GESTIONNAIRE']
const deleteRoles = ['PLATFORM_SUPERADMIN', 'ORG_ADMIN', 'ADMIN']

export function canWrite() {
  return writeRoles.includes(session.role() ?? '')
}

export function canDelete() {
  return deleteRoles.includes(session.role() ?? '')
}
