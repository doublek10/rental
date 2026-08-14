export type ApiResponse<T> = { data: T; message?: string }

type SessionUser = { id: string | number; username: string }
type SessionPayload = { user: SessionUser | null; csrf?: string | null }

const baseUrl = () => process.env.NEXT_PUBLIC_PHP_API_URL?.replace(/\/$/, '')
let csrfToken: string | null = null

export async function phpApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = baseUrl()
  if (!base) throw new Error('NEXT_PUBLIC_PHP_API_URL is not configured. Add your cPanel PHP API URL in Vercel project variables.')
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (method !== 'GET' && csrfToken) headers.set('X-CSRF-Token', csrfToken)
  const response = await fetch(`${base}${path}`, { ...init, credentials: 'include', headers })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message || `PHP API request failed (${response.status})`)
  return payload.data ?? payload
}

export const api = {
  session: async () => { const value = await phpApi<SessionPayload>('/auth/session.php'); csrfToken = value.csrf ?? csrfToken; return value },
  login: async (username: string, password: string) => { const value = await phpApi<{ user: SessionUser; csrf: string }>('/auth/login.php', { method: 'POST', body: JSON.stringify({ username, password }) }); csrfToken = value.csrf; return value },
  logout: () => phpApi('/auth/logout.php', { method: 'POST', headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : undefined }),
  list: <T>(resource: string) => phpApi<T[]>(`/resources/${resource}.php`),
  create: <T>(resource: string, body: unknown) => phpApi<T>(`/resources/${resource}.php`, { method: 'POST', body: JSON.stringify(body) }),
  update: <T>(resource: string, id: number | string, body: unknown) => phpApi<T>(`/resources/${resource}.php?id=${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (resource: string, id: number | string) => phpApi(`/resources/${resource}.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
