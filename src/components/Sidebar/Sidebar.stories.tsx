import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Home, Package, Tag, FileText, Mail, Settings, LogOut } from "lucide-react";
import { Sidebar } from "./Sidebar";
import type { NavLinkItem, NavCtaItem } from "../NavLinks/NavLinks";

const SAMPLE_LINKS: NavLinkItem[] = [
  { label: "Home", href: "#home", icon: <Home />, active: true },
  { label: "Products", href: "#products", icon: <Package /> },
  { label: "Pricing", href: "#pricing", icon: <Tag /> },
  { label: "Docs", href: "#docs", icon: <FileText /> },
  { label: "Contact", href: "#contact", icon: <Mail /> },
];

const SAMPLE_ACTIONS: NavCtaItem[] = [
  { label: "Settings", icon: <Settings />, variant: "ghost" },
  { label: "Log out", icon: <LogOut />, variant: "ghost" },
];

function Logo() {
  return (
    <span className="font-geometric text-lg font-semibold text-foreground-high">
      Mango
    </span>
  );
}

function LogoMark() {
  return (
    <span className="font-geometric text-lg font-semibold text-foreground-high">
      M
    </span>
  );
}

type StoryArgs = ComponentProps<typeof Sidebar>;

const meta = {
  title: "General/Sidebar",
  component: Sidebar,
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    logo: { control: false },
    collapsedLogo: { control: false },
    links: { control: false },
    actions: { control: false },
    collapsible: { control: "boolean" },
    defaultCollapsed: { control: "boolean" },
  },
  args: {
    logo: <Logo />,
    collapsedLogo: <LogoMark />,
    links: SAMPLE_LINKS,
    actions: SAMPLE_ACTIONS,
    collapsible: false,
    defaultCollapsed: false,
  },
  render: (args) => (
    <div className="h-screen">
      <Sidebar {...args} />
    </div>
  ),
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Collapsible: Story = {
  args: { collapsible: true },
};

export const Collapsed: Story = {
  parameters: { controls: { disable: true } },
  args: { defaultCollapsed: true },
};

export const NoActions: Story = {
  parameters: { controls: { disable: true } },
  args: { actions: [] },
};
