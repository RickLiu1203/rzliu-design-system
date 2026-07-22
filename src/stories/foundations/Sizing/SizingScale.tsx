import { useEffect, useState } from 'react'
import { Circle } from 'lucide-react'

const CONTROL_SIZES = [
  { name: 'Small', token: '--spacing-control-sm', className: 'control-sm', description: 'Compact controls, dense tables' },
  { name: 'Medium', token: '--spacing-control-md', className: 'control-md', description: 'Default button/input height' },
  { name: 'Large', token: '--spacing-control-lg', className: 'control-lg', description: 'Hero CTAs, prominent inputs' },
] as const

const ICON_SIZES = [
  { name: 'Small', token: '--spacing-icon-sm', className: 'icon-sm', description: 'Inline with text, dense UI' },
  { name: 'Medium', token: '--spacing-icon-md', className: 'icon-md', description: 'Default control icon size' },
  { name: 'Large', token: '--spacing-icon-lg', className: 'icon-lg', description: 'Standalone icon buttons' },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function ControlSizeTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(
        CONTROL_SIZES.map((s) => [s.token, readVar(s.token)]),
      ),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token / Utility</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 pr-4 font-medium">Use Case</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {CONTROL_SIZES.map(({ name, token, className, description }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              <span className="font-semibold">{name}</span>
              <div className="font-mono text-xs text-foreground-low">{token}</div>
              <div className="font-mono text-xs text-foreground-low">h-{className}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {values[token] || '—'}
            </td>
            <td className="py-3 pr-4 align-middle text-sm text-foreground-medium">
              {description}
            </td>
            <td className="py-3 align-middle">
              <div
                className="flex items-center justify-center rounded-control border border-border bg-surface px-3 text-[10px] text-foreground-low"
                style={{ height: values[token] || undefined }}
              >
                Aa
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function IconSizeTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(
        ICON_SIZES.map((s) => [s.token, readVar(s.token)]),
      ),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token / Utility</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 pr-4 font-medium">Use Case</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {ICON_SIZES.map(({ name, token, className, description }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              <span className="font-semibold">{name}</span>
              <div className="font-mono text-xs text-foreground-low">{token}</div>
              <div className="font-mono text-xs text-foreground-low">size-{className}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {values[token] || '—'}
            </td>
            <td className="py-3 pr-4 align-middle text-sm text-foreground-medium">
              {description}
            </td>
            <td className="py-3 align-middle">
              <Circle
                className="text-foreground-high"
                style={{ width: values[token] || undefined, height: values[token] || undefined }}
                strokeWidth={2}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
