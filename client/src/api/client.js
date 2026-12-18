// Small wrapper around fetch for the ITStudyHub API.
// In development Vite forwards /api and /uploads to http://localhost:5000 (see vite.config.js).
// For a separate deployed server, set VITE_API_URL (e.g. https://api.example.com).

const API_URL = import.meta.env.VITE_API_URL ?? ''
const TOKEN_KEY = 'itstudyhub_token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

let onUnauthorized = null
// Called when a logged-in request gets 401 (token expired or account deleted)
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

const SERVER_DOWN = 'Cannot reach the server. Make sure it is running (cd server && npm run dev).'

async function request(method, path, body) {
  const headers = {}
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (body instanceof FormData) {
    payload = body // browser sets the multipart Content-Type
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`${API_URL}/api${path}`, { method, headers, body: payload })
  } catch {
    throw new ApiError(0, SERVER_DOWN)
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized?.()
    if (!data && res.status >= 500) throw new ApiError(res.status, SERVER_DOWN)
    throw new ApiError(res.status, data?.message || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
  del: (path) => request('DELETE', path),
}

// Full URL for an uploaded file path like /uploads/abc.pdf
export const fileUrl = (path) => (path ? `${API_URL}${path}` : null)

// qs({ subject: 'x', page: 2, search: '' }) -> "?subject=x&page=2"
export function qs(params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, value)
  }
  const str = search.toString()
  return str ? `?${str}` : ''
}
