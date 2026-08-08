import { useEffect, useRef, useState } from 'react'
import type { ComponentProps, MouseEvent } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Home, Mail, Package, FileText, Tag } from 'lucide-react'
import { NavLinks } from './NavLinks'
import type { NavLinkItem, NavLinksOrientation } from './NavLinks'

function OrientationToggle({
  orientation,
  onChange,
}: {
  orientation: NavLinksOrientation
  onChange: (orientation: NavLinksOrientation) => void
}) {
  return (
    <button
      type="button"
      onClick={() =>
        onChange(orientation === 'horizontal' ? 'vertical' : 'horizontal')
      }
      className="self-start rounded-control border border-border px-3 py-1.5 text-sm text-foreground-medium transition-colors hover:bg-overlay-hover hover:text-foreground-high"
    >
      {orientation === 'horizontal' ? 'Switch to vertical' : 'Switch to horizontal'}
    </button>
  )
}

const SAMPLE_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '#home', icon: <Home />, active: true },
  { label: 'Products', href: '#products', icon: <Package /> },
  { label: 'Pricing', href: '#pricing', icon: <Tag /> },
  { label: 'Docs', href: '#docs', icon: <FileText />, disabled: true },
  { label: 'Contact', href: '#contact', icon: <Mail /> },
]

type StoryArgs = ComponentProps<typeof NavLinks>

const meta = {
  title: 'General/NavLinks',
  component: NavLinks,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Horizontal row for a desktop navbar, vertical stack for a mobile menu panel.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px)',
    },
    iconOnly: {
      control: 'boolean',
      description:
        'Vertical-only. Collapses each item to an icon-only square matching IconButton’s footprint -- every link needs an `icon`.',
    },
    links: { control: 'object' },
  },
  args: {
    links: SAMPLE_LINKS,
    orientation: 'horizontal',
    size: 'md',
    iconOnly: false,
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Horizontal: Story = {
  parameters: { controls: { disable: true } },
  args: { orientation: 'horizontal' },
}

export const Vertical: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="w-64">
      <NavLinks {...args} orientation="vertical" />
    </div>
  ),
}

export const IconOnly: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="w-14">
      <NavLinks {...args} orientation="vertical" iconOnly />
    </div>
  ),
}

export const WithActiveLink: Story = {
  parameters: { controls: { disable: true } },
  args: {
    links: [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products', active: true },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Contact', href: '#contact' },
    ],
  },
}

export const WithDisabledLink: Story = {
  parameters: { controls: { disable: true } },
  args: {
    links: [
      { label: 'Home', href: '#home', active: true },
      { label: 'Products', href: '#products' },
      { label: 'Beta Features', href: '#beta', disabled: true },
      { label: 'Contact', href: '#contact' },
    ],
  },
}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-center gap-6">
      <NavLinks size="sm" links={SAMPLE_LINKS} />
      <NavLinks size="md" links={SAMPLE_LINKS} />
      <NavLinks size="lg" links={SAMPLE_LINKS} />
    </div>
  ),
}

function InteractiveDemo() {
  const [activeHref, setActiveHref] = useState('#home')
  const [orientation, setOrientation] = useState<NavLinksOrientation>('horizontal')

  const links: NavLinkItem[] = [
    { label: 'Home', href: '#home' },
    { label: 'Products', href: '#products' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Docs', href: '#docs', disabled: true },
    { label: 'Contact', href: '#contact' },
  ].map((link) => ({
    ...link,
    active: link.href === activeHref,
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      setActiveHref(link.href)
    },
  }))

  return (
    <div className="flex flex-col items-center gap-4">
      <OrientationToggle orientation={orientation} onChange={setOrientation} />
      <div className={orientation === 'vertical' ? 'w-64' : undefined}>
        <NavLinks links={links} orientation={orientation} />
      </div>
    </div>
  )
}

export const Interactive: Story = {
  name: 'Interactive (route switching)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Every link is just an `href` on the same domain. Click between them to see the active pill slide over to the selected item -- a page router would call this on route change, but the component itself has no idea a "route" is involved.',
      },
    },
  },
  render: () => <InteractiveDemo />,
}

const SCROLL_SECTIONS = [
  {
    id: 'overview',
    title: 'Overview',
    body: 'A quick summary of what this panel covers.',
  },
  {
    id: 'installation',
    title: 'Installation',
    body: 'Steps to get the package installed and configured.',
  },
  {
    id: 'usage',
    title: 'Usage',
    body: 'Common patterns for using the component day to day.',
  },
  {
    id: 'api',
    title: 'API',
    body: 'The full list of props this component accepts.',
  },
]

function SectionScrollDemo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState(SCROLL_SECTIONS[0].id)
  const [orientation, setOrientation] = useState<NavLinksOrientation>('horizontal')

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let debounceId: number | null = null

    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (!mostVisible) return

        // Coalesce the run of crossings a fast scroll fires (one per section
        // passed) into the single section it settles on, so the indicator
        // doesn't retarget mid-flight for every waypoint in between.
        if (debounceId != null) window.clearTimeout(debounceId)
        debounceId = window.setTimeout(() => {
          setActiveId(mostVisible.target.id)
        }, 100)
      },
      { root: container, threshold: 0.6 },
    )

    const sectionEls = container.querySelectorAll('[data-scroll-section]')
    sectionEls.forEach((el) => observer.observe(el))

    return () => {
      observer.disconnect()
      if (debounceId != null) window.clearTimeout(debounceId)
    }
  }, [])

  const links: NavLinkItem[] = SCROLL_SECTIONS.map((section) => ({
    label: section.title,
    href: `#${section.id}`,
    active: section.id === activeId,
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      containerRef.current
        ?.querySelector(`#${section.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
  }))

  const isVertical = orientation === 'vertical'

  return (
    <div className="flex w-[28rem] flex-col gap-4">
      <OrientationToggle orientation={orientation} onChange={setOrientation} />
      <div className={isVertical ? 'flex gap-4' : 'flex flex-col gap-4'}>
        <div className={isVertical ? 'w-40 shrink-0' : undefined}>
          <NavLinks links={links} orientation={orientation} size="sm" />
        </div>
        <div
          ref={containerRef}
          className={
            isVertical
              ? 'h-64 flex-1 overflow-y-auto rounded-control border border-border'
              : 'h-64 overflow-y-auto rounded-control border border-border'
          }
        >
          {SCROLL_SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              data-scroll-section
              className="flex h-64 shrink-0 flex-col justify-center gap-2 border-b border-border px-6 last:border-b-0"
            >
              <h3 className="text-lg font-medium text-foreground-high">
                {section.title}
              </h3>
              <p className="text-sm text-foreground-medium">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export const SectionScroll: Story = {
  name: 'Interactive (same-page scroll)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Sometimes an `href` is just an anchor into the current page instead of a different route. Clicking a link smooth-scrolls the panel below and the active state (and the sliding indicator) follows automatically via IntersectionObserver as you scroll -- no special "internal link" type needed on NavLinkItem.',
      },
    },
  },
  render: () => <SectionScrollDemo />,
}
