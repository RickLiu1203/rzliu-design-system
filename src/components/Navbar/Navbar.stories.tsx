import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LogIn, UserPlus } from "lucide-react";
import { Navbar } from "./Navbar";
import type { NavCtaItem } from "./Navbar";
import type { NavLinkItem } from "../NavLinks/NavLinks";

const SAMPLE_LINKS: NavLinkItem[] = [
  { label: "Home", href: "#home", active: true },
  { label: "Products", href: "#products" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
  { label: "Contact", href: "#contact" },
];

const SAMPLE_ACTIONS: NavCtaItem[] = [
  { label: "Log in", icon: <LogIn />, variant: "ghost" },
  { label: "Sign up", icon: <UserPlus />, variant: "solid" },
];

function Logo() {
  return (
    <span className="font-geometric text-lg font-semibold text-foreground-high">
      Mango
    </span>
  );
}

type StoryArgs = ComponentProps<typeof Navbar>;

const meta = {
  title: "General/Navbar",
  component: Navbar,
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    logo: { control: false },
    links: { control: "object" },
    linksPosition: {
      control: "inline-radio",
      options: ["center", "left", "right"],
    },
    actions: { control: false },
  },
  args: {
    logo: <Logo />,
    links: SAMPLE_LINKS,
    linksPosition: "center",
    actions: SAMPLE_ACTIONS,
  },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LinksLeft: Story = {
  args: { linksPosition: "left" },
};

export const LinksRight: Story = {
  args: { linksPosition: "right" },
};

export const NoLinks: Story = {
  args: { links: [] },
};
