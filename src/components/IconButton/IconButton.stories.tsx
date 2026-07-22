import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, Plus, Search, Settings, Trash2, X } from 'lucide-react'
import { IconButton } from './IconButton'

const ICONS = {
  plus: Plus,
  trash: Trash2,
  close: X,
  settings: Settings,
  search: Search,
  check: Check,
} as const

type IconName = keyof typeof ICONS

interface StoryArgs extends ComponentProps<typeof IconButton> {
  iconName: IconName
}

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['solid', 'secondary', 'ghost'],
      description: 'Visual weight — one Solid action per view is typical.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description:
        'sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px) — width and height are equal.',
    },
    // Real prop is ReactNode, which Storybook can't render a usable control
    // for -- hide it and drive the icon through the iconName select below.
    icon: { control: false, table: { disable: true } },
    iconName: {
      control: 'select',
      options: Object.keys(ICONS),
      name: 'icon',
    },
    disabled: {
      control: 'boolean',
    },
    isLoading: {
      control: 'boolean',
      description: 'Shows a spinner in place of the icon and disables the button.',
    },
    'aria-label': {
      control: 'text',
      description: 'Required — the only accessible name for an icon-only control.',
    },
  },
  args: {
    variant: 'solid',
    size: 'md',
    // `icon` is a required prop on the component, but this story drives it
    // through `iconName` below -- this default only exists to satisfy that
    // required type; the render function always overrides it.
    icon: <Plus />,
    iconName: 'plus',
    disabled: false,
    isLoading: false,
    'aria-label': 'Add item',
  },
  render: ({ iconName, ...args }) => {
    const Icon = ICONS[iconName]
    return <IconButton {...args} icon={<Icon />} />
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <IconButton variant="solid" icon={<Plus />} aria-label="Add item" />
      <IconButton variant="secondary" icon={<Plus />} aria-label="Add item" />
      <IconButton variant="ghost" icon={<Plus />} aria-label="Add item" />
    </div>
  ),
}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <IconButton size="sm" icon={<Plus />} aria-label="Add item" />
      <IconButton size="md" icon={<Plus />} aria-label="Add item" />
      <IconButton size="lg" icon={<Plus />} aria-label="Add item" />
    </div>
  ),
}

export const Loading: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <IconButton variant="solid" icon={<Trash2 />} isLoading aria-label="Delete item" />
      <IconButton variant="secondary" icon={<Trash2 />} isLoading aria-label="Delete item" />
      <IconButton variant="ghost" icon={<Trash2 />} isLoading aria-label="Delete item" />
    </div>
  ),
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <IconButton variant="solid" icon={<X />} disabled aria-label="Close" />
      <IconButton variant="secondary" icon={<X />} disabled aria-label="Close" />
      <IconButton variant="ghost" icon={<X />} disabled aria-label="Close" />
    </div>
  ),
}
