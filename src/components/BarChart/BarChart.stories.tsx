import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { BarChart } from './BarChart'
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
  singleSource: [{ x: 'Site A', direct: 40, referral: 25, organic: 15 }],
  monthly: [
    { x: 'Jan', value: 32 },
    { x: 'Feb', value: 41 },
    { x: 'Mar', value: 28 },
    { x: 'Apr', value: 47 },
    { x: 'May', value: 39 },
  ],
} satisfies Record<string, CategoricalDatum[]>

const PRESETS = {
  single: { config: CONFIGS.single, data: DATASETS.monthly },
  multiSource: { config: CONFIGS.triple, data: DATASETS.quarters },
  singleStack: { config: CONFIGS.triple, data: DATASETS.singleSource },
  manySeries: { config: CONFIGS.five, data: DATASETS.quarters },
} as const

type PresetName = keyof typeof PRESETS

interface StoryArgs extends ComponentProps<typeof BarChart> {
  preset: PresetName
}

const meta = {
  title: 'Charts/BarChart',
  component: BarChart,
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
    stacked: {
      control: 'boolean',
      description: 'Stacks each row\'s series into one bar instead of grouping them side by side.',
    },
    horizontal: {
      control: 'boolean',
      description: 'Lays categories out top-to-bottom with bars growing rightward, instead of left-to-right categories with bars growing upward.',
    },
    legend: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right', 'none'],
      description: 'Where the click-to-isolate legend renders. Defaults to "bottom" for 2+ series, "none" otherwise.',
    },
    interactive: {
      control: 'boolean',
      description: 'Shows a per-category tooltip and dims other categories on hover.',
    },
    animate: {
      control: 'boolean',
      description: 'Grows bars in from the baseline on mount. Plays once per mount -- revisit the story to replay.',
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
    preset: 'multiSource',
    accent: 'var(--color-foreground-high)',
    stacked: false,
    horizontal: false,
    legend: 'bottom',
    interactive: true,
    animate: true,
    textSize: '2xs',
    showAxisLabels: true,
    'aria-label': 'Signups by channel, Q1-Q4',
  },
  render: ({ preset, ...args }) => (
    <div className="w-[30rem]">
      <BarChart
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

export const GroupedVsStacked: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">Grouped</p>
        <BarChart data={DATASETS.quarters} config={CONFIGS.triple} accent="var(--color-foreground-high)" className="h-56" />
      </div>
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">Stacked</p>
        <BarChart data={DATASETS.quarters} config={CONFIGS.triple} stacked accent="var(--color-foreground-high)" className="h-56" />
      </div>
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
          <BarChart data={DATASETS.quarters} config={CONFIGS.triple} legend={legend} accent="var(--color-foreground-high)" className="h-48" />
        </div>
      ))}
    </div>
  ),
}

export const Horizontal: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">Grouped</p>
        <BarChart data={DATASETS.quarters} config={CONFIGS.triple} horizontal accent="var(--color-foreground-high)" className="h-56" />
      </div>
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">Stacked</p>
        <BarChart data={DATASETS.quarters} config={CONFIGS.triple} stacked horizontal accent="var(--color-foreground-high)" className="h-56" />
      </div>
    </div>
  ),
}

export const SingleStackedBar: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-64">
      <BarChart data={DATASETS.singleSource} config={CONFIGS.triple} stacked accent="var(--color-foreground-high)" className="h-56" />
    </div>
  ),
}

export const SelfFadeVsGradientAccent: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">accent only (self-fade)</p>
        <BarChart data={DATASETS.quarters} config={CONFIGS.triple} stacked accent="var(--color-primary-mango)" className="h-56" />
      </div>
      <div className="w-72">
        <p className="mb-2 text-center text-xs text-foreground-medium">accent + accentTo</p>
        <BarChart
          data={DATASETS.quarters}
          config={CONFIGS.triple}
          stacked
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
      <BarChart
        data={DATASETS.quarters}
        config={CONFIGS.five}
        stacked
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
      <BarChart data={DATASETS.monthly} config={CONFIGS.single} accent="var(--color-foreground-high)" className="h-56" />
    </div>
  ),
}
