import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { alertRules } from '@/data/alerts'
import { personas } from '@/data/demo'
import type { Incident, Permit, Snag } from '@/data/ops'
import type { AlertRule, Persona, Role } from '@/data/types'

export interface DiaryNote {
  id: string
  jobId: string
  author: string
  text: string
  at: Date
}

export interface ToolboxTalk {
  id: string
  jobId: string
  topic: string
  attendees: number
  at: Date
}

interface Added {
  permits: Permit[]
  incidents: Incident[]
  snags: Snag[]
  diary: DiaryNote[]
  toolbox: ToolboxTalk[]
}

interface DemoState {
  persona: Persona
  setRole: (r: Role) => void
  /** Every action taken in the session, keyed like `rams:rm1`. */
  flags: Record<string, string>
  setFlag: (key: string, value: string) => void
  added: Added
  add: <K extends keyof Added>(key: K, item: Added[K][number]) => void
  offHire: Record<string, boolean>
  requestOffHire: (id: string) => void
  rules: AlertRule[]
  toggleRule: (id: string) => void
}

const Ctx = createContext<DemoState | null>(null)

let seq = 0
export const newId = (p: string) => `${p}-new-${++seq}`

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('director')
  const [flags, setFlags] = useState<Record<string, string>>({})
  const [added, setAdded] = useState<Added>({ permits: [], incidents: [], snags: [], diary: [], toolbox: [] })
  const [rules, setRules] = useState(alertRules)
  const setFlag = useCallback((key: string, value: string) => setFlags((f) => ({ ...f, [key]: value })), [])
  const add = useCallback(<K extends keyof Added>(key: K, item: Added[K][number]) => setAdded((a) => ({ ...a, [key]: [item, ...a[key]] })), [])
  const value = useMemo<DemoState>(() => {
    const offHire = Object.fromEntries(Object.entries(flags).filter(([k]) => k.startsWith('offhire:')).map(([k]) => [k.slice(8), true]))
    return {
      persona: personas.find((p) => p.role === role)!,
      setRole,
      flags,
      setFlag,
      added,
      add,
      offHire,
      requestOffHire: (id) => setFlag(`offhire:${id}`, 'requested'),
      rules,
      toggleRule: (id) => setRules((r) => r.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x))),
    }
  }, [role, flags, added, rules, setFlag, add])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDemo() {
  const v = useContext(Ctx)
  if (!v) throw new Error('DemoProvider missing')
  return v
}

export const homeFor = (_r: Role) => '/today'
