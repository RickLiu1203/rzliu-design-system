import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, Star, Tag as TagIcon } from 'lucide-react'
import { Tag } from './Tag'

const ICONS = {
  none: null,
  check: Check,
  tag: TagIcon,
  star: Star,
} as const

type IconName = keyof typeof ICONS

interface StoryArgs extends ComponentProps<typeof Tag> {
  leadingIconName: IconName
}

function TagPlayground({ leadingIconName, ...args }: StoryArgs) {
  const Leading = ICONS[leadingIconName]
  return <Tag {...args} leadingIcon={Leading ? <Leading /> : undefined} />
}

const meta = {
  title: 'Components/Tag',
  component: Tag,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary'],
      description: 'primary = filled/high-emphasis · secondary = bordered/quiet (default)',
    },
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md'],
      description: 'xs = control-xs (24px) · sm = control-sm (32px) · md = control-md (40px)',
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
    variant: 'secondary',
    size: 'sm',
    leadingIconName: 'none',
    children: 'React',
  },
  render: TagPlayground,
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Tag variant="secondary">Secondary</Tag>
      <Tag variant="primary">Primary</Tag>
    </div>
  ),
}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Tag size="xs">Dense</Tag>
      <Tag size="sm">Compact</Tag>
      <Tag size="md">Standard</Tag>
    </div>
  ),
}

export const WithLeadingIcon: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Tag leadingIcon={<TagIcon />}>Category</Tag>
      <Tag variant="primary" leadingIcon={<Check />}>
        Verified
      </Tag>
    </div>
  ),
}
