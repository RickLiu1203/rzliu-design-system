import { useState } from 'react'
import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { DatePicker } from './DatePicker'

type StoryArgs = ComponentProps<typeof DatePicker>

function PlaygroundDemo(args: StoryArgs) {
  const [value, setValue] = useState<Date | undefined>(undefined)
  return (
    <div className="w-80">
      <DatePicker {...args} value={value} onChange={setValue} />
    </div>
  )
}

function AllSizesDemo() {
  const [sm, setSm] = useState<Date | undefined>(undefined)
  const [md, setMd] = useState<Date | undefined>(undefined)
  const [lg, setLg] = useState<Date | undefined>(undefined)
  return (
    <div className="flex w-80 flex-col gap-4">
      <DatePicker size="sm" value={sm} onChange={setSm} placeholder="Compact" />
      <DatePicker size="md" value={md} onChange={setMd} placeholder="Standard" />
      <DatePicker size="lg" value={lg} onChange={setLg} placeholder="Large" />
    </div>
  )
}

function WithSelectionDemo() {
  const today = new Date()
  const [value, setValue] = useState<Date | undefined>(
    new Date(today.getFullYear(), today.getMonth(), 10),
  )
  return (
    <div className="w-80">
      <DatePicker value={value} onChange={setValue} label="Date" />
    </div>
  )
}

function WithMinMaxDemo() {
  const today = new Date()
  const [value, setValue] = useState<Date | undefined>(undefined)
  const min = new Date(today.getFullYear(), today.getMonth(), 1)
  const max = new Date(today.getFullYear(), today.getMonth(), 20)
  return (
    <div className="w-80">
      <DatePicker
        value={value}
        onChange={setValue}
        min={min}
        max={max}
        label="Date"
        helperText="Only this month's first 20 days are selectable."
      />
    </div>
  )
}

function WithPresetsDemo() {
  const [value, setValue] = useState<Date | undefined>(undefined)
  const today = new Date()
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
  const presets = [
    { label: 'Today', value: today },
    { label: 'Yesterday', value: yesterday },
  ]
  return (
    <div className="w-80">
      <DatePicker value={value} onChange={setValue} label="Date" presets={presets} />
    </div>
  )
}

function InvalidDemo() {
  const [value, setValue] = useState<Date | undefined>(undefined)
  return (
    <div className="w-80">
      <DatePicker
        value={value}
        onChange={setValue}
        label="Date"
        invalid
        errorMessage="Select a date to continue."
      />
    </div>
  )
}

function RequiredDemo() {
  const [value, setValue] = useState<Date | undefined>(undefined)
  return (
    <div className="w-80">
      <DatePicker value={value} onChange={setValue} label="Date" required />
    </div>
  )
}

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px)',
    },
    value: { control: false, table: { disable: true } },
    onChange: { control: false, table: { disable: true } },
    min: { control: false, table: { disable: true } },
    max: { control: false, table: { disable: true } },
    disabledDates: { control: false, table: { disable: true } },
    firstDayOfWeek: { control: false, table: { disable: true } },
    presets: { control: false, table: { disable: true } },
    invalid: {
      control: 'boolean',
      description: 'Swaps the border and error text to the --color-invalid token.',
    },
    required: {
      control: 'boolean',
      description: 'Marks the field as required and appends a * to the label.',
    },
    fullWidth: {
      control: 'boolean',
      description: 'Stretches the field to fill its container. Defaults to hugging its content.',
    },
    disabled: {
      control: 'boolean',
    },
    placeholder: {
      control: 'text',
    },
    label: {
      control: 'text',
      description: 'Rendered above the field, linked via htmlFor/id.',
    },
    helperText: {
      control: 'text',
      description: 'Muted text rendered below the field. Hidden while errorMessage is set.',
    },
    errorMessage: {
      control: 'text',
      description: 'Rendered below the field in place of helperText.',
    },
  },
  args: {
    size: 'md',
    invalid: false,
    required: false,
    fullWidth: false,
    disabled: false,
    placeholder: 'Select a date...',
    label: 'Label',
    helperText: '',
    errorMessage: '',
  },
  render: PlaygroundDemo,
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: AllSizesDemo,
}

export const WithSelection: Story = {
  parameters: { controls: { disable: true } },
  render: WithSelectionDemo,
}

export const WithMinMax: Story = {
  parameters: { controls: { disable: true } },
  render: WithMinMaxDemo,
}

export const WithPresets: Story = {
  parameters: { controls: { disable: true } },
  render: WithPresetsDemo,
}

export const Invalid: Story = {
  parameters: { controls: { disable: true } },
  render: InvalidDemo,
}

export const Required: Story = {
  parameters: { controls: { disable: true } },
  render: RequiredDemo,
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <DatePicker disabled placeholder="Disabled" />
    </div>
  ),
}
