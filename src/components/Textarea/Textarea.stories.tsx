import type { Meta, StoryObj } from '@storybook/react-vite'
import { Textarea } from './Textarea'

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm/md/lg map to the same text and padding scale as Input.',
    },
    rows: {
      control: 'number',
      description: 'Native rows attribute -- sets the initial height.',
    },
    resizable: {
      control: 'boolean',
      description: 'Lets the user drag the bottom-right corner to resize the field vertically.',
    },
    invalid: {
      control: 'boolean',
      description: 'Swaps the border to the high-contrast foreground token. No status colors exist in this system.',
    },
    required: {
      control: 'boolean',
      description: 'Marks the native textarea as required and appends a * to the label.',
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
    rows: 4,
    resizable: true,
    invalid: false,
    required: false,
    disabled: false,
    placeholder: 'Enter text...',
    label: 'Label',
    helperText: '',
    errorMessage: '',
  },
  render: (args) => (
    <div className="w-80">
      <Textarea {...args} />
    </div>
  ),
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Textarea size="sm" placeholder="Compact" />
      <Textarea size="md" placeholder="Standard" />
      <Textarea size="lg" placeholder="Large" />
    </div>
  ),
}

export const Invalid: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Textarea
        label="Bio"
        invalid
        defaultValue="too short"
        errorMessage="Enter at least 50 characters."
      />
    </div>
  ),
}

export const WithLabelAndHelperText: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Textarea
        label="Feedback"
        placeholder="Tell us what you think..."
        helperText="Shared with the product team."
      />
    </div>
  ),
}

export const Required: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Textarea label="Cover letter" required placeholder="Dear hiring manager..." />
    </div>
  ),
}

export const NotResizable: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Textarea resizable={false} placeholder="Fixed height" />
    </div>
  ),
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Textarea disabled placeholder="Disabled" />
    </div>
  ),
}
