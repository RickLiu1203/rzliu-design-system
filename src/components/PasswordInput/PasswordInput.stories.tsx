import type { Meta, StoryObj } from '@storybook/react-vite'
import { PasswordInput } from './PasswordInput'

const meta = {
  title: 'Components/PasswordInput',
  component: PasswordInput,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px)',
    },
    leadingIcon: { control: false, table: { disable: true } },
    invalid: {
      control: 'boolean',
      description: 'Swaps the border to the high-contrast foreground token. No status colors exist in this system.',
    },
    required: {
      control: 'boolean',
      description: 'Marks the native input as required and appends a * to the label.',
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
    disabled: false,
    placeholder: 'Enter password...',
    label: 'Password',
    helperText: '',
    errorMessage: '',
  },
  render: (args) => (
    <div className="w-80">
      <PasswordInput {...args} />
    </div>
  ),
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <PasswordInput size="sm" placeholder="Compact" />
      <PasswordInput size="md" placeholder="Standard" />
      <PasswordInput size="lg" placeholder="Large" />
    </div>
  ),
}

export const Invalid: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <PasswordInput
        label="Password"
        invalid
        defaultValue="short"
        errorMessage="Must be at least 8 characters."
      />
    </div>
  ),
}

export const Required: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <PasswordInput label="Password" required />
    </div>
  ),
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <PasswordInput disabled placeholder="Disabled" />
    </div>
  ),
}
