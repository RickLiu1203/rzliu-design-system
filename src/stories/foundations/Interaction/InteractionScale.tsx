import { useEffect, useState } from 'react'

const CONTROLS = [
  { name: 'Control', token: '--color-control', className: 'bg-control' },
  { name: 'Control border', token: '--color-control-border', className: 'bg-control-border' },
] as const

const INTERACTIVE = [
  { name: 'Hover', token: '--color-interactive-hover', className: 'bg-interactive-hover' },
  { name: 'Active', token: '--color-interactive-active', className: 'bg-interactive-active' },
] as const

const SOLID = [
  { name: 'Solid', token: '--color-solid', className: 'bg-solid' },
  { name: 'Solid hover', token: '--color-solid-hover', className: 'bg-solid-hover' },
  { name: 'Solid active', token: '--color-solid-active', className: 'bg-solid-active' },
  {
    name: 'Solid foreground',
    token: '--color-solid-foreground',
    className: 'bg-solid-foreground',
  },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

function SwatchTable({
  rows,
}: {
  rows: ReadonlyArray<{ name: string; token: string; className: string }>
}) {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(Object.fromEntries(rows.map((r) => [r.token, readVar(r.token)])))
  }, [rows])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 font-medium">Swatch</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, token, className }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm whitespace-nowrap text-foreground-high">
              {name}
              <div className="font-mono text-xs text-foreground-low">{token}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {values[token] || '—'}
            </td>
            <td className="py-3 align-middle">
              <div className={`h-10 w-16 rounded-md border border-border ${className}`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function ControlTable() {
  return <SwatchTable rows={CONTROLS} />
}

export function InteractiveTable() {
  return (
    <div className="space-y-4">
      <SwatchTable rows={INTERACTIVE} />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-control border border-border bg-transparent px-3 py-1.5 text-sm text-foreground-high hover:bg-interactive-hover active:bg-interactive-active"
        >
          Ghost hover me
        </button>
        <button
          type="button"
          className="rounded-control border border-border bg-surface px-3 py-1.5 text-sm text-foreground-high hover:bg-interactive-hover active:bg-interactive-active"
        >
          On surface
        </button>
      </div>
    </div>
  )
}

export function SolidTable() {
  return (
    <div className="space-y-4">
      <SwatchTable rows={SOLID} />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-control bg-solid px-3 py-1.5 text-sm text-solid-foreground hover:bg-solid-hover active:bg-solid-active"
        >
          Solid hover me
        </button>
      </div>
    </div>
  )
}

export function FocusDemo() {
  return (
    <div className="flex flex-wrap gap-3 py-2">
      <button
        type="button"
        className="rounded-control border border-border bg-surface px-3 py-1.5 text-sm text-foreground-high outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Tab to focus
      </button>
      <input
        type="text"
        defaultValue="Focus this input"
        className="rounded-control border border-control-border bg-control px-3 py-1.5 text-sm text-foreground-high outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />
    </div>
  )
}

export function DisabledDemo() {
  const [opacity, setOpacity] = useState('')

  useEffect(() => {
    setOpacity(readVar('--opacity-disabled'))
  }, [])

  return (
    <div className="space-y-3">
      <p className="font-mono text-sm text-foreground-medium">
        --opacity-disabled: {opacity || '—'}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="rounded-control bg-solid px-3 py-1.5 text-sm text-solid-foreground"
        >
          Enabled
        </button>
        <button
          type="button"
          disabled
          className="rounded-control bg-solid px-3 py-1.5 text-sm text-solid-foreground opacity-disabled pointer-events-none"
        >
          Disabled
        </button>
        <input
          type="text"
          disabled
          defaultValue="Disabled input"
          className="rounded-control border border-control-border bg-control px-3 py-1.5 text-sm text-foreground-high opacity-disabled"
        />
      </div>
    </div>
  )
}
