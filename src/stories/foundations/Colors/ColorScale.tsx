import { useEffect, useState } from 'react'

const SEMANTIC = [
  { name: 'Background', token: '--color-background', className: 'bg-background' },
  { name: 'Surface', token: '--color-surface', className: 'bg-surface' },
  { name: 'Foreground — high', token: '--color-foreground-high', className: 'bg-foreground-high' },
  { name: 'Foreground — medium', token: '--color-foreground-medium', className: 'bg-foreground-medium' },
  { name: 'Foreground — low', token: '--color-foreground-low', className: 'bg-foreground-low' },
  { name: 'Border', token: '--color-border', className: 'bg-border' },
  { name: 'Error', token: '--color-error', className: 'bg-error' },
  { name: 'Success', token: '--color-success', className: 'bg-success' },
] as const

const FRUITS = {
  mango: [
    { name: 'Primary', token: '--color-primary-mango', className: 'bg-primary-mango' },
    { name: 'Secondary', token: '--color-secondary-mango', className: 'bg-secondary-mango' },
    { name: 'Tertiary', token: '--color-tertiary-mango', className: 'bg-tertiary-mango' },
  ],
} as const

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

export function SemanticTable() {
  return <SwatchTable rows={SEMANTIC} />
}

export function GradientTable({ fruit }: { fruit: keyof typeof FRUITS }) {
  return <SwatchTable rows={FRUITS[fruit]} />
}

export function GradientSample({ fruit }: { fruit: keyof typeof FRUITS }) {
  return (
    <div
      className="h-32 w-full rounded-xl border border-border"
      style={{
        background: `radial-gradient(circle at 36% 32%, var(--color-tertiary-${fruit}) 0%, var(--color-secondary-${fruit}) 45%, var(--color-primary-${fruit}) 85%)`,
      }}
    />
  )
}
