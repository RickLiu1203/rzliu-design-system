import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Mail, Search, User } from 'lucide-react'
import { Input } from './Input'

const ICONS = {
  none: null,
  search: Search,
  mail: Mail,
  user: User,
} as const

type IconName = keyof typeof ICONS

interface StoryArgs extends ComponentProps<typeof Input> {
  leadingIconName: IconName
  trailingIconName: IconName
}

const meta = {
  title: 'Components/Input',
  component: Input,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px)',
    },
    // Real props are ReactNode, which Storybook can't render a usable control
    // for -- hide them and drive the icons through the *Name selects below.
    leadingIcon: { control: false, table: { disable: true } },
    trailingIcon: { control: false, table: { disable: true } },
    leadingIconName: {
      control: 'select',
      options: Object.keys(ICONS),
      name: 'leading icon',
      description: 'Renders before the field. "none" removes it.',
    },
    trailingIconName: {
      control: 'select',
      options: Object.keys(ICONS),
      name: 'trailing icon',
      description: 'Renders after the field. "none" removes it -- leading and trailing can both be set at once.',
    },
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
    leadingIconName: 'none',
    trailingIconName: 'none',
    invalid: false,
    required: false,
    disabled: false,
    placeholder: 'Enter text...',
    label: 'Label',
    helperText: '',
    errorMessage: '',
  },
  render: ({ leadingIconName, trailingIconName, ...args }) => {
    const Leading = ICONS[leadingIconName]
    const Trailing = ICONS[trailingIconName]
    return (
      <div className="w-80">
        <Input
          {...args}
          leadingIcon={Leading ? <Leading /> : undefined}
          trailingIcon={Trailing ? <Trailing /> : undefined}
        />
      </div>
    )
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Input size="sm" placeholder="Compact" />
      <Input size="md" placeholder="Standard" />
      <Input size="lg" placeholder="Large" />
    </div>
  ),
}

export const WithIcons: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Input leadingIcon={<Search />} placeholder="Search" />
      <Input trailingIcon={<Mail />} placeholder="Email" />
      <Input leadingIcon={<User />} trailingIcon={<Mail />} placeholder="Username" />
    </div>
  ),
}

export const Invalid: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Input
        label="Email"
        invalid
        defaultValue="not-an-email"
        errorMessage="Enter a valid email address."
      />
    </div>
  ),
}

export const WithLabelAndHelperText: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Input
        label="Username"
        placeholder="jappleseed"
        helperText="This is shown to other people."
      />
    </div>
  ),
}

export const Required: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Input label="Email" required placeholder="jappleseed@example.com" />
    </div>
  ),
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Input disabled placeholder="Disabled" />
    </div>
  ),
}
