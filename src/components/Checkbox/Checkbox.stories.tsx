import { useState } from 'react'
import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from './Checkbox'

type StoryArgs = ComponentProps<typeof Checkbox>

const meta = {
  title: 'General/Checkbox',
  component: Checkbox,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'sm = 16px box (compact) · md = 20px box (standard)',
    },
    label: {
      control: 'text',
      description: 'Rendered beside the checkbox, linked via htmlFor/id.',
    },
    disabled: {
      control: 'boolean',
    },
    indeterminate: {
      control: 'boolean',
      description:
        'Shows a dash instead of a checkmark, independent of checked.',
    },
    defaultChecked: {
      control: 'boolean',
      name: 'checked (default)',
    },
  },
  args: {
    size: 'md',
    label: 'Accept terms and conditions',
    disabled: false,
    indeterminate: false,
    defaultChecked: false,
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

const TASK_OPTIONS = ['Design review', 'Write tests', 'Ship it'] as const

function GroupDemo() {
  const [selected, setSelected] = useState<Set<(typeof TASK_OPTIONS)[number]>>(
    new Set(['Design review']),
  )

  const toggle = (option: (typeof TASK_OPTIONS)[number]) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(option)) {
        next.delete(option)
      } else {
        next.add(option)
      }
      return next
    })
  }

  return (
    <div className="flex flex-col gap-3">
      {TASK_OPTIONS.map((option) => (
        <Checkbox
          key={option}
          label={option}
          checked={selected.has(option)}
          onChange={() => toggle(option)}
        />
      ))}
    </div>
  )
}

export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: GroupDemo,
}

function IndeterminateDemo() {
  const [checkedItems, setCheckedItems] = useState([true, false, false])
  const allChecked = checkedItems.every(Boolean)
  const someChecked = checkedItems.some(Boolean) && !allChecked

  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        label="Select all"
        checked={allChecked}
        indeterminate={someChecked}
        onChange={(event) =>
          setCheckedItems(checkedItems.map(() => event.target.checked))
        }
      />
      <div className="ml-6 flex flex-col gap-3">
        {checkedItems.map((checked, index) => (
          <Checkbox
            key={index}
            label={`Item ${index + 1}`}
            checked={checked}
            onChange={(event) =>
              setCheckedItems(
                checkedItems.map((value, i) =>
                  i === index ? event.target.checked : value,
                ),
              )
            }
          />
        ))}
      </div>
    </div>
  )
}

export const Indeterminate: Story = {
  parameters: { controls: { disable: true } },
  render: IndeterminateDemo,
}

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Checkbox size="sm" label="Compact" defaultChecked />
      <Checkbox size="md" label="Standard" defaultChecked />
    </div>
  ),
}

export const CheckedAndUnchecked: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Checkbox label="Off" />
      <Checkbox label="On" defaultChecked />
    </div>
  ),
}

export const WithoutLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Checkbox aria-label="Checkbox setting" />,
}

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <Checkbox label="Off" disabled />
      <Checkbox label="On" disabled defaultChecked />
      <Checkbox label="Mixed" disabled indeterminate />
    </div>
  ),
}
