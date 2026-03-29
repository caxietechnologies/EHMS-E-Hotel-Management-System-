import { useSearchParams } from 'react-router-dom'
import { getRole } from '../lib/auth'
import type { Role } from '../lib/portal'

/** URL `?role=` overrides auth for legacy portal-switcher parity; otherwise uses logged-in role. */
export function usePortalRole(): Role {
  const [sp] = useSearchParams()
  const q = sp.get('role')
  if (q === 'guest' || q === 'staff' || q === 'admin') return q
  return getRole() ?? 'guest'
}
