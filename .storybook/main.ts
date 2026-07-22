import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@storybook/addon-a11y",
    {
      name: "@storybook/addon-docs",
      // Enables GFM (pipe tables, strikethrough, task lists) in .mdx docs
      // pages — without this, markdown tables render as literal `| a | b |`
      // text instead of an actual <table>.
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
  ],
  "framework": "@storybook/react-vite",
} as StorybookConfig;
export default config;