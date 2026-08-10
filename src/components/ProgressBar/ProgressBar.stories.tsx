import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from './ProgressBar'

type StoryArgs = ComponentProps<typeof ProgressBar>

const meta = {
  title: 'General/ProgressBar',
  component: ProgressBar,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    value: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
    },
    max: {
      control: 'number',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = 8px track · md = 12px track · lg = 16px track',
    },
    accent: {
      control: 'color',
      description: 'Fill color -- any CSS color or design token, including status tokens like var(--color-error)/var(--color-success).',
    },
    showValue: {
      control: 'boolean',
      description: 'Renders the rounded percentage trailing the track.',
    },
    animate: {
      control: 'boolean',
      description: 'Sweeps the fill in on mount with a spring bounce. Plays once per mount -- revisit the story to replay.',
    },
    'aria-label': {
      control: 'text',
    },
  },
  args: {
    value: 60,
    max: 100,
    size: 'md',
    accent: 'var(--color-solid)',
    showValue: true,
    animate: false,
    'aria-label': 'Upload progress',
  },
  render: (args) => (
    <ProgressBar {...args} className="w-64" />
  ),
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-64 flex-col gap-4">
      <ProgressBar size="sm" value={40} aria-label="Small" />
      <ProgressBar size="md" value={40} aria-label="Medium" />
      <ProgressBar size="lg" value={40} aria-label="Large" />
    </div>
  ),
}

export const WithValue: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-64 flex-col gap-4">
      <ProgressBar value={25} showValue aria-label="Quarter" />
      <ProgressBar value={75} showValue aria-label="Three quarters" />
      <ProgressBar value={100} showValue aria-label="Complete" />
    </div>
  ),
}

export const Entrance: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <ProgressBar value={70} showValue animate aria-label="Sync progress" className="w-64" />
  ),
}

export const Tones: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-64 flex-col gap-4">
      <ProgressBar value={55} accent="var(--color-solid)" aria-label="Neutral" />
      <ProgressBar value={90} accent="var(--color-success)" aria-label="Success" />
      <ProgressBar value={30} accent="var(--color-error)" aria-label="Error" />
    </div>
  ),
}
