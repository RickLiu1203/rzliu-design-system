import { useEffect, useState } from 'react'
import { seriesColor } from '../../../components/Chart/seriesColor'

const STROKE_WIDTHS = [
  { name: 'Small', token: '--chart-stroke-sm', description: 'Dense/inline sparklines, table cells' },
  { name: 'Medium', token: '--chart-stroke-md', description: 'Default line weight' },
  { name: 'Large', token: '--chart-stroke-lg', description: 'Emphasized or standalone charts' },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function StrokeWidthTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(STROKE_WIDTHS.map((s) => [s.token, readVar(s.token)])),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token</th>
          <th className="py-2 pr-4 font-medium">Value</th>
          <th className="py-2 pr-4 font-medium">Use Case</th>
          <th className="py-2 font-medium">Visual</th>
        </tr>
      </thead>
      <tbody>
        {STROKE_WIDTHS.map(({ name, token, description }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              <span className="font-semibold">{name}</span>
              <div className="font-mono text-xs text-foreground-low">{token}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {values[token] || '—'}
            </td>
            <td className="py-3 pr-4 align-middle text-sm text-foreground-medium">
              {description}
            </td>
            <td className="py-3 align-middle">
              <svg
                width="64"
                height="24"
                viewBox="0 0 64 24"
                fill="none"
                className="overflow-visible text-foreground-high"
              >
                <path
                  d="M2,18 C10,4 16,20 24,10 C32,2 40,18 48,8 C54,2 58,10 62,6"
                  stroke="currentColor"
                  strokeWidth={values[token] || undefined}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const SERIES_COUNTS = [1, 2, 3, 4, 6] as const

function Swatches({ count, from, to }: { count: number; from: string; to?: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="inline-block size-5 shrink-0 rounded-full border border-border"
          style={{ backgroundColor: seriesColor(i, count, from, to) }}
        />
      ))}
    </div>
  )
}

export function SeriesColorTable() {
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Series count</th>
          <th className="py-2 pr-4 font-medium">accent only (self-fade)</th>
          <th className="py-2 font-medium">accent + accentTo</th>
        </tr>
      </thead>
      <tbody>
        {SERIES_COUNTS.map((count) => (
          <tr key={count} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              {count}
            </td>
            <td className="py-3 pr-4 align-middle">
              <Swatches count={count} from="var(--color-foreground-high)" />
            </td>
            <td className="py-3 align-middle">
              <Swatches count={count} from="var(--color-primary-mango)" to="var(--color-tertiary-mango)" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
