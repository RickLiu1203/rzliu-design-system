import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { LineChart } from './LineChart'
import type { CategoricalDatum, ChartConfig } from '../Chart/chartTypes'

const CONFIGS = {
  single: [{ key: 'value', label: 'Revenue' }],
  triple: [
    { key: 'direct', label: 'Direct' },
    { key: 'referral', label: 'Referral' },
    { key: 'organic', label: 'Organic' },
  ],
  five: [
    { key: 'direct', label: 'Direct' },
    { key: 'referral', label: 'Referral' },
    { key: 'organic', label: 'Organic' },
    { key: 'paid', label: 'Paid' },
    { key: 'social', label: 'Social' },
  ],
} satisfies Record<string, ChartConfig>

const DATASETS = {
  quarters: [
    { x: 'Q1', direct: 42, referral: 24, organic: 18, paid: 10, social: 6 },
    { x: 'Q2', direct: 48, referral: 20, organic: 22, paid: 14, social: 9 },
    { x: 'Q3', direct: 39, referral: 28, organic: 25, paid: 11, social: 7 },
    { x: 'Q4', direct: 55, referral: 31, organic: 20, paid: 16, social: 12 },
  ],
  monthly: [
    { x: 'Jan', value: 32 },
    { x: 'Feb', value: 41 },
    { x: 'Mar', value: 28 },
    { x: 'Apr', value: 47 },
    { x: 'May', value: 39 },
    { x: 'Jun', value: 52 },
    { x: 'Jul', value: 45 },
  ],
} satisfies Record<string, CategoricalDatum[]>

const PRESETS = {
  single: { config: CONFIGS.single, data: DATASETS.monthly },
  multiSeries: { config: CONFIGS.triple, data: DATASETS.quarters },
  manySeries: { config: CONFIGS.five, data: DATASETS.quarters },
} as const

type PresetName = keyof typeof PRESETS

interface StoryArgs extends ComponentProps<typeof LineChart> {
  preset: PresetName
}

const meta = {
  title: 'Charts/LineChart',
  component: LineChart,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    data: { control: false, table: { disable: true } },
    config: { control: false, table: { disable: true } },
    preset: {
      control: 'select',
      options: Object.keys(PRESETS),
      description: 'Sample data + config driving the chart -- swap in for real `data`/`config`.',
    },
    accent: {
      control: 'color',
      description: 'Required. Any CSS color, including design tokens like var(--color-success)/var(--color-error). When `accentTo` is unset, series are still spaced across a gradient from this color to a faded tint of itself.',
    },
    accentTo: {
      control: 'color',
      description: 'A second color -- when set, series are spaced evenly across a gradient from `accent` to this color instead of `accent`\'s own faded tint.',
    },
    strokeWidth: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Maps to the --chart-stroke-sm/md/lg tokens.',
    },
    showArea: {
      control: 'boolean',
      description: "Fills the area under each line with a low-opacity wash of that line's color.",
    },
    dots: {
      control: 'select',
      options: ['none', 'all', 'end'],
      description: 'Which points get a persistent dot, independent of hover: none, every point, or just each line\'s last point.',
    },
    legend: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right', 'none'],
      description: 'Where the click-to-isolate legend renders. Defaults to "bottom" for 2+ series, "none" otherwise.',
    },
    interactive: {
      control: 'boolean',
      description: "Shows a crosshair and a per-category tooltip listing every series' value on hover.",
    },
    animate: {
      control: 'boolean',
      description: 'Draws each line in from the left on mount. Plays once per mount -- revisit the story to replay.',
    },
    textSize: {
      control: 'select',
      options: ['2xs', 'xs', 'sm'],
      description: 'Size of the tick-value/category label text and the legend text.',
    },
    showAxisLabels: {
      control: 'boolean',
      description: 'Shows tick-value and category label text on both axes. Gridlines and the baseline stay regardless.',
    },
    'aria-label': {
      control: 'text',
      description: 'Accessible name, paired with a hidden data table for screen readers.',
    },
  },
  args: {
    preset: 'multiSeries',
    accent: 'var(--color-foreground-high)',
    strokeWidth: 'md',
    showArea: false,
    dots: 'none',
    legend: 'bottom',
    interactive: true,
    animate: true,
    textSize: '2xs',
    showAxisLabels: true,
    'aria-label': 'Signups by channel, Q1-Q4',
  },
  render: ({ preset, ...args }) => (
    <div className="w-[30rem]">
      <LineChart
        {...args}
        data={PRESETS[preset].data}
        config={PRESETS[preset].config}
      />
    </div>
  ),
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithArea: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-96">
      <LineChart data={DATASETS.quarters} config={CONFIGS.triple} showArea accent="var(--color-primary-mango)" accentTo="var(--color-tertiary-mango)" className="h-56" />
    </div>
  ),
}

export const Dots: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      {(['none', 'all', 'end'] as const).map((dots) => (
        <div key={dots} className="w-64">
          <p className="mb-2 text-center text-xs text-foreground-medium">{dots}</p>
          <LineChart data={DATASETS.quarters} config={CONFIGS.triple} dots={dots} accent="var(--color-foreground-high)" className="h-48" />
        </div>
      ))}
    </div>
  ),
}

export const LegendPositions: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-10">
      {(['top', 'bottom', 'left', 'right', 'none'] as const).map((legend) => (
        <div key={legend} className="w-72">
          <p className="mb-2 text-center text-xs text-foreground-medium">{legend}</p>
          <LineChart data={DATASETS.quarters} config={CONFIGS.triple} legend={legend} accent="var(--color-foreground-high)" className="h-48" />
        </div>
      ))}
    </div>
  ),
}

export const StrokeWidths: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      {(['sm', 'md', 'lg'] as const).map((strokeWidth) => (
        <div key={strokeWidth} className="w-56">
          <p className="mb-2 text-center text-xs text-foreground-medium">{strokeWidth}</p>
          <LineChart data={DATASETS.monthly} config={CONFIGS.single} strokeWidth={strokeWidth} accent="var(--color-foreground-high)" className="h-48" />
        </div>
      ))}
    </div>
  ),
}

export const SelfFadeVsGradientAccent: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">accent only (self-fade)</p>
        <LineChart data={DATASETS.quarters} config={CONFIGS.triple} accent="var(--color-primary-mango)" className="h-56" />
      </div>
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">accent + accentTo</p>
        <LineChart
          data={DATASETS.quarters}
          config={CONFIGS.triple}
          accent="var(--color-primary-mango)"
          accentTo="var(--color-tertiary-mango)"
          className="h-56"
        />
      </div>
    </div>
  ),
}

export const ManySeries: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[26rem]">
      <LineChart
        data={DATASETS.quarters}
        config={CONFIGS.five}
        accent="var(--color-primary-mango)"
        accentTo="var(--color-tertiary-mango)"
        className="h-56"
      />
    </div>
  ),
}

export const SingleSeries: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-96">
      <LineChart data={DATASETS.monthly} config={CONFIGS.single} showArea accent="var(--color-foreground-high)" className="h-56" />
    </div>
  ),
}
