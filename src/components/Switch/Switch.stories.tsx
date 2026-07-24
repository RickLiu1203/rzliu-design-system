import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from './Switch'

type StoryArgs = ComponentProps<typeof Switch>

const meta = {
  title: 'Components/Switch',
  component: Switch,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = 20px track · md = 24px track · lg = 28px track',
    },
    label: {
      control: 'text',
      description: 'Rendered beside the switch, linked via htmlFor/id.',
    },
    disabled: {
      control: 'boolean',
    },
    defaultChecked: {
      control: 'boolean',
      name: 'checked (default)',
    },
  },
  args: {
    size: 'md',
    label: 'Enable notifications',
    disabled: false,
    defaultChecked: false,
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Switch size="sm" label="Compact" defaultChecked />
      <Switch size="md" label="Standard" defaultChecked />
      <Switch size="lg" label="Large" defaultChecked />
    </div>
  ),
}

export const CheckedAndUnchecked: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
    </div>
  ),
}

export const WithoutLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Switch aria-label="Switch setting" />,
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Switch label="Off" disabled />
      <Switch label="On" disabled defaultChecked />
    </div>
  ),
}
