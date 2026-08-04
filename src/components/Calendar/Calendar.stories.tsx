import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Calendar } from './Calendar'
import type { CalendarSingleProps, DateRange } from './Calendar'

type StoryArgs = CalendarSingleProps

function PlaygroundDemo(args: StoryArgs) {
  const [value, setValue] = useState<Date | undefined>(undefined)
  return <Calendar {...args} value={value} onChange={setValue} />
}

function AllSizesDemo() {
  const [sm, setSm] = useState<Date | undefined>(undefined)
  const [md, setMd] = useState<Date | undefined>(undefined)
  const [lg, setLg] = useState<Date | undefined>(undefined)
  return (
    <div className="flex items-start gap-8">
      <Calendar size="sm" value={sm} onChange={setSm} />
      <Calendar size="md" value={md} onChange={setMd} />
      <Calendar size="lg" value={lg} onChange={setLg} />
    </div>
  )
}

function WithSelectionDemo() {
  const today = new Date()
  const [value, setValue] = useState<Date | undefined>(
    new Date(today.getFullYear(), today.getMonth(), 10),
  )
  return <Calendar value={value} onChange={setValue} />
}

function WithMinMaxDemo() {
  const today = new Date()
  const [value, setValue] = useState<Date | undefined>(undefined)
  const min = new Date(today.getFullYear(), today.getMonth(), 1)
  const max = new Date(today.getFullYear(), today.getMonth(), 20)
  return <Calendar value={value} onChange={setValue} min={min} max={max} />
}

function RangeSelectionDemo() {
  const [value, setValue] = useState<DateRange | undefined>(undefined)
  return <Calendar mode="range" value={value} onChange={setValue} />
}

function WithDisabledDatesDemo() {
  const [value, setValue] = useState<Date | undefined>(undefined)
  const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6
  return <Calendar value={value} onChange={setValue} disabledDates={isWeekend} />
}

function WithRenderDayLabelDemo() {
  const [value, setValue] = useState<Date | undefined>(undefined)
  return (
    <Calendar
      value={value}
      onChange={setValue}
      renderDayLabel={(date) => (date.getDate() % 5 === 0 ? '$12' : null)}
      disabledDates={(date) => date.getDate() === 15}
    />
  )
}

function WithPresetsDemo() {
  const today = new Date()
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
  const [value, setValue] = useState<Date | undefined>(today)
  const presets = [
    { label: 'Today', date: today },
    { label: 'Yesterday', date: yesterday },
  ]
  return <Calendar value={value} onChange={setValue} presets={presets} />
}

const meta = {
  title: 'Components/Calendar',
  component: Calendar,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px)',
    },
    disabled: {
      control: 'boolean',
    },
    value: { control: false, table: { disable: true } },
    onChange: { control: false, table: { disable: true } },
    min: { control: false, table: { disable: true } },
    max: { control: false, table: { disable: true } },
    disabledDates: { control: false, table: { disable: true } },
    firstDayOfWeek: { control: false, table: { disable: true } },
    renderDayLabel: { control: false, table: { disable: true } },
    presets: { control: false, table: { disable: true } },
  },
  args: {
    size: 'md',
    disabled: false,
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

export const RangeSelection: Story = {
  parameters: { controls: { disable: true } },
  render: RangeSelectionDemo,
}

export const WithDisabledDates: Story = {
  parameters: { controls: { disable: true } },
  render: WithDisabledDatesDemo,
}

export const WithRenderDayLabel: Story = {
  parameters: { controls: { disable: true } },
  render: WithRenderDayLabelDemo,
}

export const WithPresets: Story = {
  parameters: { controls: { disable: true } },
  render: WithPresetsDemo,
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Calendar disabled />,
}
