import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowUpRight } from 'lucide-react'
import { Card } from './Card'
import { Button } from '../Button/Button'
import { IconButton } from '../IconButton/IconButton'

const meta = {
  title: 'Components/Card',
  component: Card,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

const TAGS = ['React', 'TypeScript', 'Tailwind']

function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-chip border border-border px-2 py-0.5 text-xs text-foreground-low">
      {children}
    </span>
  )
}

export const Playground: Story = {
  render: () => (
    <Card className="w-80">
      <Card.Header>
        <h3 className="text-base font-medium text-foreground-high">
          Project name
        </h3>
        <IconButton
          variant="ghost"
          size="sm"
          icon={<ArrowUpRight />}
          aria-label="Open project"
        />
      </Card.Header>
      <Card.Image
        src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=450&fit=crop"
        alt="Project preview"
      />
      <Card.Body>
        <p className="text-sm text-foreground-low">
          A short description of what this project does and why it exists.
        </p>
      </Card.Body>
      <Card.Footer>
        {TAGS.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Card.Footer>
    </Card>
  ),
}

export const BodyOnly: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Card className="w-80">
      <Card.Body>
        <h3 className="mb-1 text-base font-medium text-foreground-high">
          Just a body
        </h3>
        <p className="text-sm text-foreground-low">
          With no Header, Footer, or Image, a single Card.Body reads exactly
          like a plain padded container -- no gaps, no unused slots.
        </p>
      </Card.Body>
    </Card>
  ),
}

export const HeaderAndBody: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Card className="w-80">
      <Card.Header>
        <h3 className="text-base font-medium text-foreground-high">
          No image, no footer
        </h3>
      </Card.Header>
      <Card.Body>
        <p className="text-sm text-foreground-low">
          Subcomponents are independent -- use only the ones you need.
        </p>
      </Card.Body>
    </Card>
  ),
}

export const WithFooterAction: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Card className="w-80">
      <Card.Body>
        <h3 className="mb-1 text-base font-medium text-foreground-high">
          Static card, action in footer
        </h3>
        <p className="text-sm text-foreground-low">
          The card itself isn't a link -- the click target lives inside the
          footer instead.
        </p>
      </Card.Body>
      <Card.Footer className="justify-between">
        <div className="flex gap-2">
          {TAGS.slice(0, 2).map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
        <Button size="sm" variant="secondary" trailingIcon={<ArrowUpRight />}>
          View project
        </Button>
      </Card.Footer>
    </Card>
  ),
}

export const PaddingScale: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-start gap-4">
      <Card className="w-56">
        <Card.Body padding="sm">
          <p className="text-sm text-foreground-low">padding=&quot;sm&quot;</p>
        </Card.Body>
      </Card>
      <Card className="w-56">
        <Card.Body padding="md">
          <p className="text-sm text-foreground-low">padding=&quot;md&quot;</p>
        </Card.Body>
      </Card>
      <Card className="w-56">
        <Card.Body padding="lg">
          <p className="text-sm text-foreground-low">padding=&quot;lg&quot;</p>
        </Card.Body>
      </Card>
    </div>
  ),
}

export const TiltHover: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Card className="w-80" tiltOnHover>
      <Card.Image
        src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=450&fit=crop"
        alt="Project preview"
      />
      <Card.Body>
        <h3 className="mb-1 text-base font-medium text-foreground-high">
          Move your cursor over this card
        </h3>
        <p className="text-sm text-foreground-low">
          The card tilts slightly toward the cursor position, then eases back
          flat on mouse leave.
        </p>
      </Card.Body>
    </Card>
  ),
}

export const NoDividers: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Card className="w-80">
      <Card.Header divider={false}>
        <h3 className="text-base font-medium text-foreground-high">
          No dividers
        </h3>
      </Card.Header>
      <Card.Body>
        <p className="text-sm text-foreground-low">
          Header and Footer dividers are opt-out per instance.
        </p>
      </Card.Body>
      <Card.Footer divider={false}>
        <Tag>Optional</Tag>
      </Card.Footer>
    </Card>
  ),
}
