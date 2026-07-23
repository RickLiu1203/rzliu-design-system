import { useEffect, useState } from 'react'

const LAYERS = [
  { name: 'Sticky', token: '--z-index-sticky', className: 'z-sticky', role: 'Sticky headers, navigation bars' },
  { name: 'Dropdown', token: '--z-index-dropdown', className: 'z-dropdown', role: 'Select popovers, dropdown lists' },
  { name: 'Overlay', token: '--z-index-overlay', className: 'z-overlay', role: 'Scrims, backdrop overlays' },
  { name: 'Modal', token: '--z-index-modal', className: 'z-modal', role: 'Dialog sheets, alerts, modals' },
  { name: 'Popover', token: '--z-index-popover', className: 'z-popover', role: 'Tooltips, contextual popovers' },
  { name: 'Toast', token: '--z-index-toast', className: 'z-toast', role: 'Snackbar notifications, system toasts' },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function StackingTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(
        LAYERS.map((l) => [l.token, readVar(l.token)]),
      ),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token / Utility</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 font-medium">Use Case</th>
        </tr>
      </thead>
      <tbody>
        {LAYERS.map(({ name, token, className, role }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              <span className="font-semibold">{name}</span>
              <div className="font-mono text-xs text-foreground-low">{token}</div>
              <div className="font-mono text-xs text-foreground-low">.{className}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {values[token] || '—'}
            </td>
            <td className="py-3 align-middle text-sm text-foreground-medium">
              {role}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
