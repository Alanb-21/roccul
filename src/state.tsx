import { createContext, useContext, useState, type ReactNode } from 'react'
import { alertRules } from '@/data/alerts'
import { personas } from '@/data/demo'
import type { AlertRule, Persona, Role } from '@/data/types'

interface DemoState {
  persona: Persona
  setRole: (r: Role) => void
  offHire: Record<string, boolean>
  requestOffHire: (id: string) => void
  rules: AlertRule[]
  toggleRule: (id: string) => void
}

const Ctx = createContext<DemoState | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('director')
  const [offHire, setOffHire] = useState<Record<string, boolean>>({})
  const [rules, setRules] = useState(alertRules)
  const persona = personas.find((p) => p.role === role)!
  return (
    <Ctx.Provider
      value={{
        persona,
        setRole,
        offHire,
        requestOffHire: (id) => setOffHire((o) => ({ ...o, [id]: true })),
        rules,
        toggleRule: (id) => setRules((r) => r.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x))),
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useDemo() {
  const v = useContext(Ctx)
  if (!v) throw new Error('DemoProvider missing')
  return v
}

export const homeFor = (r: Role) => (r === 'director' ? '/' : r === 'qs' ? '/commercial' : '/jobs/ifsc')
