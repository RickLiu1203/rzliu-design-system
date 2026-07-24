import { useState } from "react";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { Popover } from "./Popover";
import type { PopoverAlign, PopoverPlacement } from "./Popover";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { NavLinks } from "../NavLinks/NavLinks";
import type { NavLinkItem } from "../NavLinks/NavLinks";

type StoryArgs = ComponentProps<typeof Popover>;

function PlaygroundDemo(args: StoryArgs) {
  return (
    <div className="p-24">
      <Popover {...args} />
    </div>
  );
}

const PLACEMENTS: PopoverPlacement[] = ["top", "bottom", "left", "right"];

function PlacementsDemo() {
  return (
    <div className="grid grid-cols-2 gap-24 p-24">
      {PLACEMENTS.map((placement) => (
        <div key={placement} className="flex items-center justify-center">
          <Popover
            placement={placement}
            align="center"
            trigger={<Button variant="secondary">{placement}</Button>}
          >
            <p className="w-40 text-sm text-foreground-high">
              Content placed on the {placement}.
            </p>
          </Popover>
        </div>
      ))}
    </div>
  );
}

const MENU_LINKS: NavLinkItem[] = [
  { label: "Home", href: "#home", active: true },
  { label: "Products", href: "#products" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
];

function MenuDemo() {
  return (
    <div className="p-24">
      <Popover
        placement="bottom"
        align="end"
        className="w-56"
        trigger={<Button variant="secondary">Open menu</Button>}
      >
        <NavLinks links={MENU_LINKS} orientation="vertical" size="sm" />
      </Popover>
    </div>
  );
}

function HoverDemo() {
  return (
    <div className="p-24">
      <Popover
        placement="top"
        align="center"
        triggerOn="hover"
        trigger={
          <IconButton
            variant="ghost"
            size="sm"
            icon={<Info />}
            aria-label="More information"
          />
        }
      >
        <p className="w-48 text-sm text-foreground-high">
          Hovering the trigger opens this -- moving into the content keeps it
          open, and leaving either closes it after a short delay.
        </p>
      </Popover>
    </div>
  );
}

function OverlayDemo() {
  return (
    <div className="min-h-screen bg-background p-12">
      <div className="mb-8 flex items-center justify-between">
        <span className="font-geometric text-lg font-semibold text-foreground-high">
          Mango
        </span>
        <Popover
          placement="bottom"
          align="end"
          overlay
          className="w-64"
          trigger={<Button variant="solid">Open with overlay</Button>}
        >
          <div className="flex flex-col gap-2 p-2">
            <p className="text-sm font-medium text-foreground-high">
              Quick confirm
            </p>
            <p className="text-sm text-foreground-low">
              The page behind this blurs while it's open (the trigger stays
              sharp), and clicking the blurred area closes the popover --
              same as clicking outside.
            </p>
            <Button variant="solid" size="sm">
              Got it
            </Button>
          </div>
        </Popover>
      </div>
      <div className="grid grid-cols-3 gap-6">
        {Array.from({ length: 9 }, (_, index) => (
          <div
            key={index}
            className="flex h-32 flex-col justify-between rounded-panel border border-border bg-raised p-4"
          >
            <p className="text-sm font-medium text-foreground-high">
              Card {index + 1}
            </p>
            <p className="text-sm text-foreground-low">
              Some body text so there's real detail behind the popover for
              the blur to act on.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomCloseDemo() {
  const [count, setCount] = useState(0);
  return (
    <div className="p-24">
      <Popover
        placement="bottom"
        align="start"
        closeOnAction={false}
        className="w-56"
        trigger={<Button variant="secondary">Adjust value</Button>}
      >
        {({ close }) => (
          <div className="flex flex-col gap-3 p-1">
            <div className="flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCount((n) => n - 1)}
              >
                −
              </Button>
              <span className="text-sm text-foreground-high">{count}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCount((n) => n + 1)}
              >
                +
              </Button>
            </div>
            <Button variant="solid" size="sm" onClick={close}>
              Apply
            </Button>
          </div>
        )}
      </Popover>
    </div>
  );
}

const ALIGNS: PopoverAlign[] = ["start", "center", "end"];

const meta = {
  title: "Components/Popover",
  component: Popover,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    placement: {
      control: "inline-radio",
      options: PLACEMENTS,
    },
    align: {
      control: "inline-radio",
      options: ALIGNS,
    },
    triggerOn: {
      control: "inline-radio",
      options: ["click", "hover"],
    },
    closeOnAction: {
      control: "boolean",
      description:
        "Auto-closes on click of an a, button, or [role=menuitem/option] inside the content.",
    },
    overlay: {
      control: "boolean",
      description:
        "Blurs the page behind the content (trigger stays sharp) and closes on click of it.",
    },
    trigger: { control: false },
    children: { control: false },
    open: { control: false, table: { disable: true } },
    onOpenChange: { control: false, table: { disable: true } },
  },
  args: {
    placement: "bottom",
    align: "start",
    triggerOn: "click",
    closeOnAction: true,
    overlay: false,
    trigger: <Button variant="secondary">Toggle popover</Button>,
    children: (
      <p className="w-48 text-sm text-foreground-high">
        Fully custom popover content goes here.
      </p>
    ),
  },
  render: PlaygroundDemo,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Placements: Story = {
  parameters: { controls: { disable: true } },
  render: PlacementsDemo,
};

export const Menu: Story = {
  parameters: { controls: { disable: true } },
  render: MenuDemo,
};

export const Hover: Story = {
  parameters: { controls: { disable: true } },
  render: HoverDemo,
};

export const Overlay: Story = {
  parameters: { controls: { disable: true }, layout: "fullscreen" },
  render: OverlayDemo,
};

export const CustomClose: Story = {
  parameters: { controls: { disable: true } },
  render: CustomCloseDemo,
};
