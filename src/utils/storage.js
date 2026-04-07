// ─────────────────────────────────────────────────────────────────────────────
// Windoors 95 — localStorage helpers
// All keys are namespaced under "win95__<appId>__<name>"
// ─────────────────────────────────────────────────────────────────────────────

const PREFIX = 'win95__'
const sep    = '__'

const makeKey = (appId, name) => `${PREFIX}${appId}${sep}${name}`

/** Save an object/string under appId + name. Returns true on success. */
export const storageSave = (appId, name, data) => {
  try {
    const payload = JSON.stringify({ savedAt: new Date().toISOString(), data })
    localStorage.setItem(makeKey(appId, name), payload)
    return true
  } catch (e) {
    // QuotaExceededError — most likely Paint with a large canvas
    console.warn('win95 storage: save failed', e)
    return false
  }
}

/** Load previously saved data. Returns { data, savedAt } or null. */
export const storageLoad = (appId, name) => {
  try {
    const raw = localStorage.getItem(makeKey(appId, name))
    if (!raw) return null
    return JSON.parse(raw)           // { data, savedAt }
  } catch {
    return null
  }
}

/** List all save names for a given appId, newest first. */
export const storageList = (appId) => {
  const prefix = makeKey(appId, '')
  return Object.keys(localStorage)
    .filter(k => k.startsWith(prefix))
    .map(k => {
      const name = k.slice(prefix.length)
      try {
        const { savedAt } = JSON.parse(localStorage.getItem(k) || '{}')
        return { name, savedAt }
      } catch {
        return { name, savedAt: null }
      }
    })
    .sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''))
}

/** Delete a specific save. */
export const storageDelete = (appId, name) => {
  localStorage.removeItem(makeKey(appId, name))
}

/** Format a savedAt ISO string into a short human-readable label. */
export const formatSavedAt = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
    ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
