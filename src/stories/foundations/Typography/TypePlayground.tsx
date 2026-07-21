import { useEffect, useState, type ReactNode } from 'react'
import { FONTS, SIZES } from './TypeScale'

const DEFAULT_TEXT = 'The quick brown fox jumps over the lazy dog'

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function TypePlayground() {
  const [familyToken, setFamilyToken] = useState<(typeof FONTS)[number]['token']>(
    FONTS[0].token,
  )
  const [sizeKey, setSizeKey] = useState<(typeof SIZES)[number]['key']>('2xl')
  const [weight, setWeight] = useState(400)
  const [text, setText] = useState('')

  const family = FONTS.find((f) => f.token === familyToken) ?? FONTS[0]
  const size = SIZES.find((s) => s.key === sizeKey) ?? SIZES[2]

  // Storybook's docs page applies its own typography CSS to bare elements with
  // higher specificity than a single Tailwind utility class, so the size/family
  // classes get silently overridden. Reading the real token values and setting
  // them inline sidesteps that — same trick as the fontWeight slider below.
  const [previewStyle, setPreviewStyle] = useState<{
    fontFamily: string
    fontSize: string
    lineHeight: string
  }>({ fontFamily: '', fontSize: '', lineHeight: '' })

  useEffect(() => {
    setPreviewStyle({
      fontFamily: readVar(family.token),
      fontSize: readVar(`--text-${size.key}`),
      lineHeight: readVar(`--text-${size.key}--line-height`) || '1.2',
    })
  }, [family.token, size.key])

  return (
    <div className="rounded-lg border border-neutral-200 p-6">
      <div className="flex flex-wrap gap-6 border-b border-neutral-100 pb-5">
        <FieldGroup label="Font">
          {FONTS.map((f) => (
            <ToggleButton
              key={f.token}
              active={f.token === familyToken}
              onClick={() => setFamilyToken(f.token)}
            >
              {f.name}
            </ToggleButton>
          ))}
        </FieldGroup>

        <FieldGroup label="Size">
          {SIZES.map((s) => (
            <ToggleButton
              key={s.key}
              active={s.key === sizeKey}
              onClick={() => setSizeKey(s.key)}
            >
              {s.key}
            </ToggleButton>
          ))}
        </FieldGroup>

        <FieldGroup label={`Weight — ${weight}`}>
          <input
            type="range"
            min={100}
            max={900}
            step={10}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="mt-1 w-44 accent-neutral-900"
          />
        </FieldGroup>
      </div>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={DEFAULT_TEXT}
        className="mt-5 w-full border-none p-0 text-sm text-neutral-500 outline-none placeholder:text-neutral-400"
      />

      <p
        className="mt-4 min-h-12 break-words text-neutral-900"
        style={{ ...previewStyle, fontWeight: weight }}
      >
        {text || DEFAULT_TEXT}
      </p>
    </div>
  )
}

function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
        {label}
      </span>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  )
}

function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1 text-sm transition-colors ${
        active
          ? 'border-neutral-900 bg-neutral-900 text-white'
          : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
      }`}
    >
      {children}
    </button>
  )
}
