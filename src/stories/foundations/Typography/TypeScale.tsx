import { useEffect, useState } from 'react'

export const FONTS = [
  {
    name: 'Albert Sans',
    role: 'Primary — default, applied globally',
    token: '--font-sans',
    className: 'font-sans',
  },
  {
    name: 'Geom',
    role: 'Secondary — opt-in via class',
    token: '--font-geometric',
    className: 'font-geometric',
  },
] as const

export const SIZES = [
  { key: '2xs', className: 'text-2xs' },
  { key: 'xs', className: 'text-xs' },
  { key: 'sm', className: 'text-sm' },
  { key: 'base', className: 'text-base' },
  { key: 'lg', className: 'text-lg' },
  { key: 'xl', className: 'text-xl' },
  { key: '2xl', className: 'text-2xl' },
  { key: '3xl', className: 'text-3xl' },
  { key: '4xl', className: 'text-4xl' },
  { key: '5xl', className: 'text-5xl' },
] as const

const WEIGHTS = [
  { name: 'Regular', className: 'font-normal', value: 400 },
  { name: 'Medium', className: 'font-medium', value: 500 },
  { name: 'Semibold', className: 'font-semibold', value: 600 },
  { name: 'Bold', className: 'font-bold', value: 700 },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

type ScaleRow = {
  key: string
  className: string
  rem: string
  px: string
  lineHeight: string
}

export function FontFamilyTable() {
  const [stacks, setStacks] = useState<Record<string, string>>({})

  useEffect(() => {
    setStacks({
      '--font-sans': readVar('--font-sans'),
      '--font-geometric': readVar('--font-geometric'),
    })
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token</th>
          <th className="py-2 pr-4 font-medium">Role</th>
          <th className="py-2 pr-4 font-medium">Class</th>
          <th className="py-2 font-medium">Sample</th>
        </tr>
      </thead>
      <tbody>
        {FONTS.map(({ name, role, token, className }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {token}
            </td>
            <td className="py-3 pr-4 align-middle text-sm text-foreground-medium">{role}</td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {className}
            </td>
            <td
              className={`py-3 align-middle text-lg text-foreground-high ${className}`}
              title={stacks[token]}
            >
              {name} — Aa Bb Cc 123
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function TypeScaleTable() {
  const [rows, setRows] = useState<ScaleRow[]>([])

  useEffect(() => {
    setRows(
      SIZES.map(({ key, className }) => {
        const rem = readVar(`--text-${key}`)
        const remValue = Number.parseFloat(rem)
        const px = Number.isNaN(remValue) ? '—' : `${remValue * 16}px`
        const lineHeight = readVar(`--text-${key}--line-height`) || '1'
        return { key, className, rem, px, lineHeight }
      }),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Class</th>
          <th className="py-2 pr-4 font-medium">Size</th>
          <th className="py-2 pr-4 font-medium">Line height</th>
          <th className="py-2 font-medium">Sample</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, className, rem, px, lineHeight }) => (
          <tr key={key} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium">
              text-{key}
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium whitespace-nowrap">
              {rem} / {px}
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium">
              {lineHeight}
            </td>
            <td className={`py-3 align-middle text-foreground-high ${className}`}>
              Aa Bb Cc 123
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function FontWeightTable() {
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Class</th>
          <th className="py-2 pr-4 font-medium">Weight</th>
          <th className="py-2 font-medium">Sample</th>
        </tr>
      </thead>
      <tbody>
        {WEIGHTS.map(({ name, className, value }) => (
          <tr key={className} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium">
              {className}
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium">
              {value} · {name}
            </td>
            <td className={`py-3 align-middle text-lg text-foreground-high ${className}`}>
              Aa Bb Cc 123
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
