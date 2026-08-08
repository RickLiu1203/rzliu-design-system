import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Sparkline } from './Sparkline'

const DATASETS = {
  uptrend: [4, 6, 5, 8, 7, 10, 9, 13, 12, 16],
  downtrend: [16, 14, 15, 11, 12, 8, 9, 5, 6, 3],
  volatile: [8, 12, 6, 14, 5, 11, 4, 13, 7, 15, 6, 10],
  flat: [7, 7, 8, 7, 7, 6, 7, 7, 8, 7],
} as const

type DatasetName = keyof typeof DATASETS

interface StoryArgs extends ComponentProps<typeof Sparkline> {
  datasetName: DatasetName
}

const meta = {
  title: 'Charts/Sparkline',
  component: Sparkline,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    data: { control: false, table: { disable: true } },
    datasetName: {
      control: 'select',
      options: Object.keys(DATASETS),
      name: 'dataset',
      description: 'Sample series driving the chart -- swap in for a real `data` array.',
    },
    accent: {
      control: 'color',
      description: 'Flat color for the line, area, and end dot -- any CSS color or design token.',
    },
    strokeWidth: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'Line thickness in on-screen pixels.',
    },
    showArea: {
      control: 'boolean',
      description: 'Fills the area under the line.',
    },
    showEndDot: {
      control: 'boolean',
      description: 'Marks the last data point.',
    },
    interactive: {
      control: 'boolean',
      description: 'Shows a crosshair + value tooltip that follow the pointer.',
    },
    animate: {
      control: 'boolean',
      description: 'Draws the line in on mount. Plays once per mount -- revisit the story to replay.',
    },
    'aria-label': {
      control: 'text',
      description: 'Accessible name. Renders decorative (aria-hidden) when omitted.',
    },
  },
  args: {
    datasetName: 'uptrend',
    accent: 'var(--color-foreground-high)',
    strokeWidth: 'md',
    showArea: true,
    showEndDot: true,
    interactive: true,
    animate: true,
    'aria-label': 'Revenue trend, last 10 days',
  },
  render: ({ datasetName, ...args }) => (
    <Sparkline {...args} data={[...DATASETS[datasetName]]} className="h-16 w-56" />
  ),
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Entrance: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Sparkline
      data={[...DATASETS.volatile]}
      accent="var(--color-foreground-high)"
      showArea
      showEndDot
      animate
      className="h-24 w-96"
    />
  ),
}

export const Hover: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Sparkline
      data={[...DATASETS.volatile]}
      accent="var(--color-foreground-high)"
      showArea
      showEndDot
      interactive
      className="h-24 w-96"
    />
  ),
}

export const Trends: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-8">
      <Sparkline data={[...DATASETS.uptrend]} accent="var(--color-foreground-high)" showArea showEndDot interactive className="h-10 w-32" />
      <Sparkline data={[...DATASETS.downtrend]} accent="var(--color-foreground-high)" showArea showEndDot interactive className="h-10 w-32" />
      <Sparkline data={[...DATASETS.volatile]} accent="var(--color-foreground-high)" showArea showEndDot interactive className="h-10 w-32" />
      <Sparkline data={[...DATASETS.flat]} accent="var(--color-foreground-high)" showArea showEndDot interactive className="h-10 w-32" />
    </div>
  ),
}

export const StrokeWidths: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-8">
      <Sparkline data={[...DATASETS.volatile]} accent="var(--color-foreground-high)" strokeWidth="sm" className="h-10 w-32" />
      <Sparkline data={[...DATASETS.volatile]} accent="var(--color-foreground-high)" strokeWidth="md" className="h-10 w-32" />
      <Sparkline data={[...DATASETS.volatile]} accent="var(--color-foreground-high)" strokeWidth="lg" className="h-10 w-32" />
    </div>
  ),
}

export const WithArea: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-8">
      <Sparkline data={[...DATASETS.uptrend]} accent="var(--color-foreground-high)" showArea={false} className="h-10 w-32" />
      <Sparkline data={[...DATASETS.uptrend]} accent="var(--color-foreground-high)" showArea className="h-10 w-32" />
    </div>
  ),
}
