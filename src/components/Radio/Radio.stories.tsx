import { useState } from 'react'
import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Radio } from './Radio'

type StoryArgs = ComponentProps<typeof Radio>

const meta = {
  title: 'Components/Radio',
  component: Radio,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = 16px ring · md = 20px ring · lg = 24px ring',
    },
    label: {
      control: 'text',
      description: 'Rendered beside the radio, linked via htmlFor/id.',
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
    label: 'Email me updates',
    name: 'playground',
    disabled: false,
    defaultChecked: false,
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

const FREQUENCY_OPTIONS = ['Weekly digest', 'Daily digest', 'Never'] as const

function GroupDemo() {
  const [selected, setSelected] = useState<(typeof FREQUENCY_OPTIONS)[number]>(
    'Weekly digest',
  )

  return (
    <div className="flex flex-col gap-3">
      {FREQUENCY_OPTIONS.map((option) => (
        <Radio
          key={option}
          name="frequency"
          label={option}
          checked={selected === option}
          onChange={() => setSelected(option)}
        />
      ))}
    </div>
  )
}

export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: GroupDemo,
}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Radio size="sm" name="sizes" label="Compact" defaultChecked />
      <Radio size="md" name="sizes" label="Standard" defaultChecked />
      <Radio size="lg" name="sizes" label="Large" defaultChecked />
    </div>
  ),
}

export const CheckedAndUnchecked: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Radio name="checked-demo" label="Off" />
      <Radio name="checked-demo-2" label="On" defaultChecked />
    </div>
  ),
}

export const WithoutLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Radio name="no-label" aria-label="Radio setting" />,
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Radio name="disabled-demo" label="Off" disabled />
      <Radio name="disabled-demo-2" label="On" disabled defaultChecked />
    </div>
  ),
}
