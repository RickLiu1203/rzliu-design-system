import { useEffect, useState } from 'react'

const LEVELS = [
  {
    name: 'Background',
    token: '--color-background',
    className: 'bg-background',
    role: 'Page canvas',
  },
  {
    name: 'Surface',
    token: '--color-surface',
    className: 'bg-surface',
    role: 'Cards, panels, sidebars',
  },
  {
    name: 'Raised',
    token: '--color-raised',
    className: 'bg-raised',
    role: 'Dropdowns, popovers, menus',
  },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function SurfaceStack() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(Object.fromEntries(LEVELS.map((l) => [l.token, readVar(l.token)])))
  }, [])

  return (
    <div className="space-y-6">
      <div className="rounded-panel border border-border bg-background p-6">
        <p className="mb-3 font-mono text-xs text-foreground-medium">background</p>
        <div className="rounded-panel border border-border bg-surface p-6">
          <p className="mb-3 font-mono text-xs text-foreground-medium">surface</p>
          <div className="rounded-control border border-border bg-raised p-4 shadow-none">
            <p className="font-mono text-xs text-foreground-medium">raised</p>
            <p className="mt-1 text-sm text-foreground-high">Floating content lives here</p>
          </div>
        </div>
      </div>

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border text-sm text-foreground-medium">
            <th className="py-2 pr-4 font-medium">Level</th>
            <th className="py-2 pr-4 font-medium">Token</th>
            <th className="py-2 pr-4 font-medium">Value</th>
            <th className="py-2 font-medium">Role</th>
          </tr>
        </thead>
        <tbody>
          {LEVELS.map(({ name, token, className, role }) => (
            <tr key={token} className="border-b border-border/50">
              <td className="py-3 pr-4 align-middle text-sm text-foreground-high whitespace-nowrap">
                <span className="inline-flex items-center gap-2">
                  <span className={`inline-block h-4 w-4 rounded-sm border border-border ${className}`} />
                  {name}
                </span>
              </td>
              <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
                {token}
              </td>
              <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
                {values[token] || '—'}
              </td>
              <td className="py-3 align-middle text-sm text-foreground-medium">{role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function DepthRules() {
  return (
    <ul className="list-disc space-y-2 pl-5 text-sm text-foreground-high">
      <li>
        <strong className="font-medium">No shadows</strong> for elevation. If you reach for{' '}
        <code className="font-mono text-xs">shadow-*</code>, stop — use a surface step + border.
      </li>
      <li>
        <strong className="font-medium">One border token</strong> — always{' '}
        <code className="font-mono text-xs">border-border</code> at 1px. Raised panels do not get a
        stronger border.
      </li>
      <li>
        <strong className="font-medium">Sidebars match the canvas</strong> when possible (
        <code className="font-mono text-xs">background</code>), separated by a border — not a
        different surface hue that splits the layout into two worlds.
      </li>
      <li>
        <strong className="font-medium">Inputs are not surfaces</strong> — use control tokens (see
        Interaction), which sit slightly inset.
      </li>
    </ul>
  )
}
