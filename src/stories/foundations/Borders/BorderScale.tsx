import { useEffect, useState } from 'react'

const WIDTHS = [
  { key: '0', className: 'border-0', px: 0 },
  { key: 'DEFAULT', className: 'border border-solid', px: 1 },
  { key: '2', className: 'border-2 border-solid', px: 2 },
  { key: '4', className: 'border-4 border-solid', px: 4 },
  { key: '8', className: 'border-8 border-solid', px: 8 },
] as const

const RADII = [
  { key: 'none', className: 'rounded-none', var: null },
  { key: 'xs', className: 'rounded-xs', var: '--radius-xs' },
  { key: 'sm', className: 'rounded-sm', var: '--radius-sm' },
  { key: 'md', className: 'rounded-md', var: '--radius-md' },
  { key: 'lg', className: 'rounded-lg', var: '--radius-lg' },
  { key: 'xl', className: 'rounded-xl', var: '--radius-xl' },
  { key: '2xl', className: 'rounded-2xl', var: '--radius-2xl' },
  { key: '3xl', className: 'rounded-3xl', var: '--radius-3xl' },
  { key: '4xl', className: 'rounded-4xl', var: '--radius-4xl' },
  { key: 'full', className: 'rounded-full', var: null },
] as const

const SEMANTIC_RADII = [
  { name: 'Chip', token: '--radius-chip', className: 'rounded-chip', description: 'Tight tags, badges, chips' },
  { name: 'Control', token: '--radius-control', className: 'rounded-control', description: 'Buttons, form inputs, selection controls' },
  { name: 'Panel', token: '--radius-panel', className: 'rounded-panel', description: 'Cards, modals, sidebars' },
] as const

const STYLES = [
  { name: 'Solid', className: 'border-solid' },
  { name: 'Dashed', className: 'border-dashed' },
  { name: 'Dotted', className: 'border-dotted' },
  { name: 'Double', className: 'border-double' },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function BorderWidthTable() {
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Class</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {WIDTHS.map(({ key, className, px }) => (
          <tr key={key} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {key === 'DEFAULT' ? 'border' : `border-${key}`}
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {px}px
            </td>
            <td className="py-3 align-middle">
              <div className={`h-10 w-10 border-foreground-high ${className}`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function BorderRadiusTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(
        RADII.filter((r) => r.var).map((r) => [r.var as string, readVar(r.var as string)]),
      ),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Class</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {RADII.map(({ key, className, var: cssVar }) => (
          <tr key={key} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              rounded-{key}
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {cssVar ? values[cssVar] || '—' : key === 'full' ? '9999px' : '0px'}
            </td>
            <td className="py-3 align-middle">
              <div className={`h-10 w-10 border-2 border-foreground-high ${className}`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function BorderStyleTable() {
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Class</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {STYLES.map(({ name, className }) => (
          <tr key={className} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high whitespace-nowrap">
              {name}
              <div className="font-mono text-xs text-foreground-low">{className}</div>
            </td>
            <td className="py-3 align-middle">
              <div className={`h-0 w-32 border-t-2 border-foreground-high ${className}`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function SemanticBorderRadiusTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(
        SEMANTIC_RADII.map((r) => [r.token, readVar(r.token)]),
      ),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token / Utility</th>
          <th className="py-2 pr-4 font-medium">Resolved Value</th>
          <th className="py-2 pr-4 font-medium">Use Case</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {SEMANTIC_RADII.map(({ name, token, className, description }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              <span className="font-semibold">{name}</span>
              <div className="font-mono text-xs text-foreground-low">{token}</div>
              <div className="font-mono text-xs text-foreground-low">.{className}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {values[token] || '—'}
            </td>
            <td className="py-3 pr-4 align-middle text-sm text-foreground-medium">
              {description}
            </td>
            <td className="py-3 align-middle">
              <div className={`h-12 w-20 border border-border bg-surface ${className} flex items-center justify-center text-[10px] text-foreground-low`} style={{ borderColor: 'var(--color-border)' }}>
                Sample
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
