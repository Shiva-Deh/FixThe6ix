export type PersistedGiftCard = {
  id: number
  store: string
  last4: string
  initialBalance: number
  remainingBalance: number
  status: string
  addedDate: string
  addedBy: string
  notes?: string
}

const STORAGE_KEY = "fixthe6ix.persistedGiftCards"

function isBrowser() {
  return typeof window !== "undefined"
}

export function loadPersistedGiftCards(): PersistedGiftCard[] {
  if (!isBrowser()) return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as PersistedGiftCard[]
  } catch {
    return []
  }
}

export function savePersistedGiftCards(cards: PersistedGiftCard[]) {
  if (!isBrowser()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
}

export function upsertPersistedGiftCard(card: PersistedGiftCard) {
  const existing = loadPersistedGiftCards()
  const key = `${card.store.toLowerCase()}::${card.last4}`
  const idx = existing.findIndex(c => `${c.store.toLowerCase()}::${c.last4}` === key)

  if (idx >= 0) {
    existing[idx] = card
  } else {
    existing.unshift(card)
  }

  savePersistedGiftCards(existing)
}

// ── Transactions ──────────────────────────────────────────────────────────────

export type PersistedTransaction = {
  id: number
  cardId: number
  date: string
  type: "spend" | "donation"
  amount: number
  volunteer: string
  recipient: string | null
  notes: string
}

const TXN_STORAGE_KEY = "fixthe6ix.persistedTransactions"

export function loadPersistedTransactions(): PersistedTransaction[] {
  if (!isBrowser()) return []

  try {
    const raw = window.localStorage.getItem(TXN_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as PersistedTransaction[]
  } catch {
    return []
  }
}

export function savePersistedTransactions(transactions: PersistedTransaction[]) {
  if (!isBrowser()) return
  window.localStorage.setItem(TXN_STORAGE_KEY, JSON.stringify(transactions))
}

export function appendPersistedTransaction(txn: PersistedTransaction) {
  const existing = loadPersistedTransactions()
  existing.push(txn)
  savePersistedTransactions(existing)
}

// ── Balance overrides ─────────────────────────────────────────────────────────
// Cards from data.json aren't in localStorage, so we can't update them via
// upsertPersistedGiftCard. Instead we store per-card balance overrides that
// get applied on top of the base data at load time.

export type PersistedBalanceOverride = {
  cardId: number
  remainingBalance: number
  status: string
}

const BALANCE_STORAGE_KEY = "fixthe6ix.persistedBalances"

export function loadPersistedBalances(): PersistedBalanceOverride[] {
  if (!isBrowser()) return []

  try {
    const raw = window.localStorage.getItem(BALANCE_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as PersistedBalanceOverride[]
  } catch {
    return []
  }
}

export function upsertPersistedBalance(override: PersistedBalanceOverride) {
  if (!isBrowser()) return
  const existing = loadPersistedBalances()
  const idx = existing.findIndex(b => b.cardId === override.cardId)

  if (idx >= 0) {
    existing[idx] = override
  } else {
    existing.push(override)
  }

  window.localStorage.setItem(BALANCE_STORAGE_KEY, JSON.stringify(existing))
}