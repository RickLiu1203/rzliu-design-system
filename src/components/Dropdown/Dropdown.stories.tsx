import { useState } from 'react'
import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Dropdown } from './Dropdown'
import type { DropdownOption } from './Dropdown'

const FRUIT_OPTIONS: DropdownOption[] = [
  { value: 'mango', label: 'Mango' },
  { value: 'durian', label: 'Durian' },
  { value: 'lychee', label: 'Lychee' },
  { value: 'dragonfruit', label: 'Dragonfruit', disabled: true },
  { value: 'rambutan', label: 'Rambutan' },
]

type StoryArgs = ComponentProps<typeof Dropdown>

function PlaygroundDemo(args: StoryArgs) {
  const [value, setValue] = useState<string | undefined>(undefined)
  return (
    <div className="w-80">
      <Dropdown {...args} value={value} onChange={setValue} />
    </div>
  )
}

function AllSizesDemo() {
  const [sm, setSm] = useState<string | undefined>(undefined)
  const [md, setMd] = useState<string | undefined>(undefined)
  const [lg, setLg] = useState<string | undefined>(undefined)
  return (
    <div className="flex w-80 flex-col gap-4">
      <Dropdown size="sm" options={FRUIT_OPTIONS} value={sm} onChange={setSm} placeholder="Compact" />
      <Dropdown size="md" options={FRUIT_OPTIONS} value={md} onChange={setMd} placeholder="Standard" />
      <Dropdown size="lg" options={FRUIT_OPTIONS} value={lg} onChange={setLg} placeholder="Large" />
    </div>
  )
}

function WithSelectionDemo() {
  const [value, setValue] = useState<string | undefined>('mango')
  return (
    <div className="w-80">
      <Dropdown options={FRUIT_OPTIONS} value={value} onChange={setValue} label="Fruit" />
    </div>
  )
}

function WithDisabledOptionDemo() {
  const [value, setValue] = useState<string | undefined>(undefined)
  return (
    <div className="w-80">
      <Dropdown
        options={FRUIT_OPTIONS}
        value={value}
        onChange={setValue}
        label="Fruit"
        helperText="Dragonfruit is out of season."
      />
    </div>
  )
}

function InvalidDemo() {
  const [value, setValue] = useState<string | undefined>(undefined)
  return (
    <div className="w-80">
      <Dropdown
        options={FRUIT_OPTIONS}
        value={value}
        onChange={setValue}
        label="Fruit"
        invalid
        errorMessage="Select a fruit to continue."
      />
    </div>
  )
}

function RequiredDemo() {
  const [value, setValue] = useState<string | undefined>(undefined)
  return (
    <div className="w-80">
      <Dropdown options={FRUIT_OPTIONS} value={value} onChange={setValue} label="Fruit" required />
    </div>
  )
}

const meta = {
  title: 'Components/Dropdown',
  component: Dropdown,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px)',
    },
    options: { control: false, table: { disable: true } },
    value: { control: false, table: { disable: true } },
    onChange: { control: false, table: { disable: true } },
    invalid: {
      control: 'boolean',
      description: 'Swaps the border and error text to the --color-invalid token.',
    },
    required: {
      control: 'boolean',
      description: 'Marks the field as required and appends a * to the label.',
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
    options: FRUIT_OPTIONS,
    size: 'md',
    invalid: false,
    required: false,
    disabled: false,
    placeholder: 'Select a fruit...',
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

export const WithDisabledOption: Story = {
  parameters: { controls: { disable: true } },
  render: WithDisabledOptionDemo,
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
      <Dropdown options={FRUIT_OPTIONS} disabled placeholder="Disabled" />
    </div>
  ),
}
