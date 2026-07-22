import { useEffect, useState } from 'react'

const STEPS = [
  0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64,
] as const

function readSpacingBaseRem() {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--spacing')
    .trim()
  const parsed = Number.parseFloat(raw)
  return Number.isNaN(parsed) ? 0.25 : parsed
}

type Row = { step: number; rem: string; px: number }

export function SpacingScaleTable() {
  const [rows, setRows] = useState<Row[]>([])

  useEffect(() => {
    const base = readSpacingBaseRem()
    setRows(
      STEPS.map((step) => {
        const rem = base * step
        return { step, rem: `${rem}rem`, px: rem * 16 }
      }),
    )
  }, [])

  const maxPx = rows.length ? Math.max(...rows.map((r) => r.px)) : 1

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ step, rem, px }) => (
          <tr key={step} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {step}
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {rem} / {px}px
            </td>
            <td className="py-3 align-middle">
              <div
                className="h-3 rounded-sm bg-foreground-high"
                style={{ width: `${Math.max((px / maxPx) * 320, 2)}px` }}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
