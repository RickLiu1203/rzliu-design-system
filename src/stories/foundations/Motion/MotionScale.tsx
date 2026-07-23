import { useEffect, useState } from 'react'

const EASINGS = [
  { name: 'Standard', token: '--ease-standard', className: 'ease-standard', formula: 'cubic-bezier(0.2, 0, 0, 1)' },
  { name: 'Enter (ease-out)', token: '--ease-enter', className: 'ease-enter', formula: 'cubic-bezier(0, 0, 0.2, 1)' },
  { name: 'Exit (ease-in)', token: '--ease-exit', className: 'ease-exit', formula: 'cubic-bezier(0.4, 0, 1, 1)' },
  { name: 'In-out', token: '--ease-in-out', className: 'ease-in-out', formula: 'cubic-bezier(0.42, 0, 0.58, 1)' },
] as const

const DURATIONS = [
  { name: 'Bullet', token: '--transition-duration-bullet', className: 'duration-bullet', value: '50ms' },
  { name: 'Blitz', token: '--transition-duration-blitz', className: 'duration-blitz', value: '100ms' },
  { name: 'Rapid', token: '--transition-duration-rapid', className: 'duration-rapid', value: '150ms' },
  { name: 'Normal', token: '--transition-duration-normal', className: 'duration-normal', value: '200ms' },
  { name: 'Slow', token: '--transition-duration-slow', className: 'duration-slow', value: '300ms' },
] as const

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

function MotionTrack({ transitionClass }: { transitionClass: string }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-full max-w-[240px] h-8 rounded-sm bg-control p-1 border border-control-border cursor-pointer overflow-hidden"
    >
      <div
        className={`absolute top-1 bottom-1 w-6 rounded-sm bg-solid transition-all ${transitionClass}`}
        style={{
          left: hovered ? 'calc(100% - 28px)' : '4px',
        }}
      />
    </div>
  )
}

export function EasingTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(EASINGS.map((e) => [e.token, readVar(e.token)])),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token / Utility</th>
          <th className="py-2 pr-4 font-medium">Resolved Value</th>
          <th className="py-2 font-medium">Visual Test (hover row)</th>
        </tr>
      </thead>
      <tbody>
        {EASINGS.map(({ name, token, className, formula }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              <span className="font-semibold">{name}</span>
              <div className="font-mono text-xs text-foreground-low">{token}</div>
              <div className="font-mono text-xs text-foreground-low">.{className}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium">
              {values[token] || formula}
            </td>
            <td className="py-3 align-middle">
              <MotionTrack transitionClass={`${className} duration-slow`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function DurationTable() {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    setValues(
      Object.fromEntries(DURATIONS.map((d) => [d.token, readVar(d.token)])),
    )
  }, [])

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-border text-sm text-foreground-medium">
          <th className="py-2 pr-4 font-medium">Token / Utility</th>
          <th className="py-2 pr-4 font-medium">Resolved Value</th>
          <th className="py-2 font-medium">Visual Test (hover row)</th>
        </tr>
      </thead>
      <tbody>
        {DURATIONS.map(({ name, token, className, value }) => (
          <tr key={token} className="border-b border-border/50">
            <td className="py-3 pr-4 align-middle text-sm text-foreground-high">
              <span className="font-semibold">{name}</span>
              <div className="font-mono text-xs text-foreground-low">{token}</div>
              <div className="font-mono text-xs text-foreground-low">.{className}</div>
            </td>
            <td className="py-3 pr-4 align-middle font-mono text-sm text-foreground-medium">
              {values[token] || value}
            </td>
            <td className="py-3 align-middle">
              <MotionTrack transitionClass={`ease-standard ${className}`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
