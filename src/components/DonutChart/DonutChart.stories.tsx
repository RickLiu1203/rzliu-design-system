import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { DonutChart } from './DonutChart'
import type { CategoricalDatum, ChartConfig } from '../Chart/chartTypes'

const CONFIGS = {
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
  duo: [
    { key: 'active', label: 'Active' },
    { key: 'inactive', label: 'Inactive' },
  ],
} satisfies Record<string, ChartConfig>

const DATASETS = {
  channels: [
    { x: 'Signups', direct: 42, referral: 24, organic: 18, paid: 10, social: 6 },
  ],
  status: [{ x: 'Users', active: 68, inactive: 32 }],
} satisfies Record<string, CategoricalDatum[]>

const PRESETS = {
  multiSource: { config: CONFIGS.triple, data: DATASETS.channels },
  manySeries: { config: CONFIGS.five, data: DATASETS.channels },
  twoSlices: { config: CONFIGS.duo, data: DATASETS.status },
} as const

type PresetName = keyof typeof PRESETS

interface StoryArgs extends ComponentProps<typeof DonutChart> {
  preset: PresetName
}

const meta = {
  title: 'Charts/DonutChart',
  component: DonutChart,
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
      description: 'Required. Any CSS color, including design tokens like var(--color-success)/var(--color-error). When `accentTo` is unset, slices are still spaced across a gradient from this color to a faded tint of itself.',
    },
    accentTo: {
      control: 'color',
      description: 'A second color -- when set, slices are spaced evenly across a gradient from `accent` to this color instead of `accent`\'s own faded tint.',
    },
    thickness: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Ring thickness, from the --chart-donut-thickness-sm/md/lg tokens.',
    },
    legend: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right', 'none'],
      description: 'Where the click-to-isolate legend renders. Defaults to "bottom" for 2+ slices, "none" otherwise.',
    },
    interactive: {
      control: 'boolean',
      description: 'Dims other slices and shows a tooltip with the hovered slice\'s label, value, and share of the total.',
    },
    animate: {
      control: 'boolean',
      description: 'Sweeps the ring in from nothing on mount. Plays once per mount -- revisit the story to replay.',
    },
    textSize: {
      control: 'select',
      options: ['2xs', 'xs', 'sm'],
      description: 'Size of the legend text.',
    },
    'aria-label': {
      control: 'text',
      description: 'Accessible name, paired with a hidden data table for screen readers.',
    },
  },
  args: {
    preset: 'multiSource',
    accent: 'var(--color-foreground-high)',
    thickness: 'md',
    legend: 'bottom',
    interactive: true,
    animate: true,
    textSize: '2xs',
    'aria-label': 'Signups by channel, Q4',
  },
  render: ({ preset, ...args }) => (
    <div className="w-[22rem]">
      <DonutChart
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

export const Thicknesses: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      {(['sm', 'md', 'lg'] as const).map((thickness) => (
        <div key={thickness} className="w-56">
          <p className="mb-2 text-center text-xs text-foreground-medium">{thickness}</p>
          <DonutChart data={DATASETS.channels} config={CONFIGS.triple} thickness={thickness} accent="var(--color-foreground-high)" className="h-48" />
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
        <div key={legend} className="w-64">
          <p className="mb-2 text-center text-xs text-foreground-medium">{legend}</p>
          <DonutChart data={DATASETS.channels} config={CONFIGS.triple} legend={legend} accent="var(--color-foreground-high)" className="h-48" />
        </div>
      ))}
    </div>
  ),
}

export const SelfFadeVsGradientAccent: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-10">
      <div className="w-64">
        <p className="mb-2 text-center text-xs text-foreground-medium">accent only (self-fade)</p>
        <DonutChart data={DATASETS.channels} config={CONFIGS.triple} accent="var(--color-primary-mango)" className="h-56" />
      </div>
      <div className="w-64">
        <p className="mb-2 text-center text-xs text-foreground-medium">accent + accentTo</p>
        <DonutChart
          data={DATASETS.channels}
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
    <div className="w-80">
      <DonutChart
        data={DATASETS.channels}
        config={CONFIGS.five}
        accent="var(--color-primary-mango)"
        accentTo="var(--color-tertiary-mango)"
        className="h-64"
      />
    </div>
  ),
}

export const FewSlices: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-64">
      <DonutChart data={DATASETS.status} config={CONFIGS.duo} accent="var(--color-foreground-high)" className="h-56" />
    </div>
  ),
}
