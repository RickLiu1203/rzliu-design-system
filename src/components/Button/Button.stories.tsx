import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Button } from "./Button";

const ICONS = {
  none: null,
  arrowRight: ArrowRight,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronDown: ChevronDown,
  externalLink: ExternalLink,
  check: Check,
} as const;

type IconName = keyof typeof ICONS;

interface StoryArgs extends ComponentProps<typeof Button> {
  leadingIconName: IconName;
  trailingIconName: IconName;
}

const meta = {
  title: "General/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["solid", "secondary", "ghost"],
      description: "Visual weight — one Solid action per view is typical.",
    },
    size: {
      control: "inline-radio",
      options: ["xs", "sm", "md", "lg"],
      description:
        "xs = control-xs (24px) · sm = control-sm (32px) · md = control-md (40px) · lg = control-lg (48px)",
    },
    // Real props are ReactNode, which Storybook can't render a usable control
    // for -- hide them and drive the icons through the *Name selects below.
    leadingIcon: { control: false, table: { disable: true } },
    trailingIcon: { control: false, table: { disable: true } },
    leadingIconName: {
      control: "select",
      options: Object.keys(ICONS),
      name: "leading icon",
      description: 'Renders before the label. "none" removes it.',
    },
    trailingIconName: {
      control: "select",
      options: Object.keys(ICONS),
      name: "trailing icon",
      description:
        'Renders after the label. "none" removes it — leading and trailing can both be set at once.',
    },
    disabled: {
      control: "boolean",
    },
    align: {
      control: "inline-radio",
      options: ["leading", "center", "trailing"],
      description:
        "Horizontal position of the icon/label content -- only visible once the button is wider than its content (e.g. with fullWidth).",
    },
    fullWidth: {
      control: "boolean",
      description: "Stretches the button to fill its container.",
    },
    isLoading: {
      control: "boolean",
      description:
        "Shows a spinner in place of the icon slots and disables the button.",
    },
    children: {
      control: "text",
      name: "label",
    },
  },
  args: {
    variant: "solid",
    size: "md",
    leadingIconName: "none",
    trailingIconName: "arrowRight",
    disabled: false,
    align: "center",
    fullWidth: true,
    isLoading: false,
    children: "Continue",
  },
  render: ({ leadingIconName, trailingIconName, ...args }) => {
    const Leading = ICONS[leadingIconName];
    const Trailing = ICONS[trailingIconName];
    return (
      // Fixed-width container so the `fullWidth` control has something to
      // visibly stretch against -- without it there's no bound to fill.
      <div className="w-80">
        <Button
          {...args}
          leadingIcon={Leading ? <Leading /> : undefined}
          trailingIcon={Trailing ? <Trailing /> : undefined}
        />
      </div>
    );
  },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Button variant="solid">Solid</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
    </div>
  ),
};

export const AllSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="xs">Dense</Button>
      <Button size="sm">Compact</Button>
      <Button size="md">Standard</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const LeadingAndTrailingIcons: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Button leadingIcon={<ChevronLeft />}>Back</Button>
      <Button trailingIcon={<ArrowRight />}>Continue</Button>
      <Button leadingIcon={<ChevronLeft />} trailingIcon={<ChevronRight />}>
        Page 2
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Button variant="solid" disabled>
        Solid
      </Button>
      <Button variant="secondary" disabled>
        Secondary
      </Button>
      <Button variant="ghost" disabled>
        Ghost
      </Button>
    </div>
  ),
};

export const Loading: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Button variant="solid" isLoading>
        Solid
      </Button>
      <Button variant="secondary" isLoading>
        Secondary
      </Button>
      <Button variant="ghost" isLoading>
        Ghost
      </Button>
    </div>
  ),
};

export const FullWidth: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Button fullWidth>Continue</Button>
    </div>
  ),
};

export const Alignment: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Button align="leading" leadingIcon={<Check />} fullWidth>
        Leading
      </Button>
      <Button align="center" leadingIcon={<Check />} fullWidth>
        Center
      </Button>
      <Button align="trailing" leadingIcon={<Check />} fullWidth>
        Trailing
      </Button>
    </div>
  ),
};
