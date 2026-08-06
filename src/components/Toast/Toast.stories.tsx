import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertCircle, CheckCircle2, Star } from "lucide-react";
import { Button } from "../Button/Button";
import { Toast } from "./Toast";
import { Toaster } from "./Toaster";
import type { ToasterPosition } from "./Toaster";
import { toast } from "../../lib/toastStore";

const ICONS = {
  default: undefined,
  check: CheckCircle2,
  alert: AlertCircle,
  star: Star,
} as const;

type IconName = keyof typeof ICONS;

const POSITIONS: ToasterPosition[] = ["left", "center", "right"];

interface StoryArgs
  extends Omit<ComponentProps<typeof Toast>, "leadingIcon" | "action" | "position"> {
  leadingIconName: IconName;
  position: ToasterPosition;
  hasAction: boolean;
}

function PlaygroundDemo({
  variant,
  message,
  leadingIconName,
  size,
  hasAction,
  duration,
  position,
}: StoryArgs) {
  const Icon = ICONS[leadingIconName];
  return (
    <div className="flex flex-col items-center gap-4">
      <Button
        variant="secondary"
        onClick={() => {
          const options = {
            duration,
            size,
            leadingIcon: Icon ? <Icon /> : undefined,
            action: hasAction
              ? { label: "Undo", onClick: () => toast("Undo clicked.") }
              : undefined,
          };
          if (variant === "success") toast.success(message, options);
          else if (variant === "error") toast.error(message, options);
          else toast(message, options);
        }}
      >
        Show toast
      </Button>
      <Toaster position={position} />
    </div>
  );
}

const meta = {
  title: "General/Toast",
  component: Toast,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "success", "error"],
    },
    message: {
      control: "text",
    },
    leadingIconName: {
      control: "select",
      options: Object.keys(ICONS),
      name: "leading icon",
      description:
        "\"default\" defers to the variant's own icon (checkmark for success, exclamation circle for error, none for default).",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "sm = 320px · md = 384px · lg = 448px. Text wraps within it.",
    },
    hasAction: {
      control: "boolean",
      name: "action",
      description:
        'Adds an "Undo" action button (Button size="xs") below the message.',
    },
    duration: {
      control: { type: "number", min: 1000, step: 500 },
      description: "Milliseconds before the toast auto-dismisses.",
    },
    position: {
      control: "inline-radio",
      options: POSITIONS,
      description:
        "Toaster prop, not Toast -- horizontal placement. The stack always anchors to the top.",
    },
    onDismiss: { control: false, table: { disable: true } },
  },
  args: {
    variant: "default",
    message: "Changes saved.",
    leadingIconName: "default",
    size: "md",
    hasAction: false,
    duration: 2000,
    position: "right",
  },
  render: PlaygroundDemo,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    variant: "default",
    size: "lg",
    message: "new toast"
  }
};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-2">
      <Toast
        variant="default"
        message="Changes saved."
        duration={Infinity}
        onDismiss={() => {}}
      />
      <Toast
        variant="success"
        message="Payment received."
        duration={Infinity}
        onDismiss={() => {}}
      />
      <Toast
        variant="error"
        message="Upload failed -- try again."
        duration={Infinity}
        onDismiss={() => {}}
      />
    </div>
  ),
};

export const WithAction: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Toast
      variant="default"
      message="Item deleted."
      action={{ label: "Undo", onClick: () => {} }}
      duration={Infinity}
      onDismiss={() => {}}
    />
  ),
};

function delay<T>(value: T, ms: number, shouldReject = false) {
  return new Promise<T>((resolve, reject) => {
    setTimeout(() => (shouldReject ? reject(value) : resolve(value)), ms);
  });
}

function PromiseDemo() {
  return (
    <div className="flex gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toast.promise(
            delay("ok", 1500),
            {
              loading: "Uploading file...",
              success: "File uploaded.",
              error: "Upload failed.",
            },
            { action: { label: "Undo", onClick: () => toast("Undo clicked.") } },
          )
        }
      >
        Simulate success
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.promise(delay("failed", 1500, true), {
            loading: "Uploading file...",
            success: "File uploaded.",
            error: "Upload failed.",
          })
        }
      >
        Simulate failure
      </Button>
      <Toaster />
    </div>
  );
}

export const PromiseToast: Story = {
  parameters: { controls: { disable: true } },
  render: PromiseDemo,
};

function StackLimitDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Button
        variant="secondary"
        onClick={() => {
          for (let i = 1; i <= 5; i++) {
            toast(`Notification ${i}`, { duration: Infinity });
          }
        }}
      >
        Fire 5 toasts
      </Button>
      <Toaster />
    </div>
  );
}

export const StackLimit: Story = {
  parameters: { controls: { disable: true } },
  render: StackLimitDemo,
};

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-end gap-2">
      <Toast
        variant="success"
        size="sm"
        message="Your changes have been saved successfully."
        duration={Infinity}
        onDismiss={() => {}}
      />
      <Toast
        variant="success"
        size="md"
        message="Your changes have been saved successfully."
        duration={Infinity}
        onDismiss={() => {}}
      />
      <Toast
        variant="success"
        size="lg"
        message="Your changes have been saved successfully."
        duration={Infinity}
        onDismiss={() => {}}
      />
    </div>
  ),
};
