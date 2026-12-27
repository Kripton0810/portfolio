function resolveApiUrl() {
  const configured = import.meta.env.VITE_API_URL?.replace(/\/$/, "")
  if (configured) return configured
  if (typeof window !== "undefined" && ["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    return "http://localhost:3001"
  }
  return ""
}

const API_URL = resolveApiUrl()

export function apiEnabled() {
  return Boolean(API_URL)
}

export function apiUrl(path: string) {
  return `${API_URL}${path}`
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    const raw = await response.text()
    let message = raw
    try {
      const parsed = JSON.parse(raw) as { message?: string | string[] }
      if (parsed.message) message = Array.isArray(parsed.message) ? parsed.message.join(" ") : parsed.message
    } catch {
      /* keep the raw body */
    }
    throw new Error(message || `Request failed: ${response.status}`)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export function assetUrl(src: string) {
  if (!src) return src
  if (src.startsWith("http") || src.startsWith("/") || src.startsWith("data:")) {
    if (src.startsWith("/uploads") && API_URL) return `${API_URL}${src}`
    return src
  }
  return src
}
