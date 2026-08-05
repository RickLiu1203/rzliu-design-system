import { useEffect, useState } from 'react'
import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, Star, Tag } from 'lucide-react'
import { Chip } from './Chip'

const ICONS = {
  none: null,
  check: Check,
  tag: Tag,
  star: Star,
} as const

type IconName = keyof typeof ICONS

interface StoryArgs extends ComponentProps<typeof Chip> {
  leadingIconName: IconName
  dismissible: boolean
}

function ChipPlayground({ leadingIconName, dismissible, selected, ...args }: StoryArgs) {
  const Leading = ICONS[leadingIconName]
  const [isSelected, setIsSelected] = useState(selected)
  useEffect(() => setIsSelected(selected), [selected])
  return (
    <Chip
      {...args}
      selected={isSelected}
      leadingIcon={Leading ? <Leading /> : undefined}
      onClick={() => setIsSelected((prev) => !prev)}
      onDismiss={dismissible ? () => {} : undefined}
    />
  )
}

const meta = {
  title: 'Components/Chip',
  component: Chip,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md'],
      description: 'xs = control-xs (24px) · sm = control-sm (32px) · md = control-md (40px)',
    },
    selected: {
      control: 'boolean',
      description: 'Fully controlled -- click the chip to toggle in this playground.',
    },
    disabled: {
      control: 'boolean',
    },
    dismissible: {
      control: 'boolean',
      description: 'Adds a trailing dismiss (x) control.',
    },
    leadingIcon: { control: false, table: { disable: true } },
    leadingIconName: {
      control: 'select',
      options: Object.keys(ICONS),
      name: 'leading icon',
      description: 'Renders before the label. "none" removes it.',
    },
    children: {
      control: 'text',
      name: 'label',
    },
  },
  args: {
    size: 'sm',
    selected: false,
    disabled: false,
    dismissible: false,
    leadingIconName: 'none',
    children: 'Filter option',
  },
  render: ChipPlayground,
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Chip size="xs">Dense</Chip>
      <Chip size="sm">Compact</Chip>
      <Chip size="md">Standard</Chip>
    </div>
  ),
}

export const Selected: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Chip>Unselected</Chip>
      <Chip selected>Selected</Chip>
    </div>
  ),
}

export const WithLeadingIcon: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Chip leadingIcon={<Tag />}>Tagged</Chip>
      <Chip leadingIcon={<Check />} selected>
        Applied
      </Chip>
    </div>
  ),
}

function FilterChipRowDemo() {
  const [selected, setSelected] = useState<Set<string>>(new Set(['in-stock']))
  const filters = [
    { id: 'in-stock', label: 'In stock' },
    { id: 'under-50', label: 'Under $50' },
    { id: 'free-shipping', label: 'Free shipping' },
  ]

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex items-center gap-2">
      {filters.map((filter) => (
        <Chip
          key={filter.id}
          selected={selected.has(filter.id)}
          onClick={() => toggle(filter.id)}
        >
          {filter.label}
        </Chip>
      ))}
    </div>
  )
}

export const FilterChipRow: Story = {
  parameters: { controls: { disable: true } },
  render: () => <FilterChipRowDemo />,
}

function DismissibleDemo() {
  const [tags, setTags] = useState(['React', 'TypeScript', 'Tailwind'])

  return (
    <div className="flex items-center gap-2">
      {tags.length === 0 ? (
        <span className="text-sm text-foreground-low">No tags</span>
      ) : (
        tags.map((tag) => (
          <Chip
            key={tag}
            onDismiss={() => setTags((prev) => prev.filter((t) => t !== tag))}
          >
            {tag}
          </Chip>
        ))
      )}
    </div>
  )
}

export const Dismissible: Story = {
  parameters: { controls: { disable: true } },
  render: () => <DismissibleDemo />,
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Chip disabled>Disabled</Chip>
      <Chip disabled selected>
        Disabled selected
      </Chip>
      <Chip disabled onDismiss={() => {}}>
        Disabled tag
      </Chip>
    </div>
  ),
}
