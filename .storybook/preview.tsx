import type { Preview } from '@storybook/react-vite'
import { addons } from 'storybook/preview-api'
import '../src/index.css'
import './preview.css'

function applyTheme(theme: unknown) {
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.theme = theme
  } else {
    delete document.documentElement.dataset.theme
  }
}

// A decorator alone can't reach this: our foundation pages are plain
// components dropped straight into MDX prose, not CSF stories, so they never
// pass through the decorator pipeline. Listening on the raw preview channel
// applies regardless of how the content is rendered. 'globalsUpdated' is
// Storybook's stable core-event name for a toolbar/global change.
if (typeof document !== 'undefined') {
  const channel = addons.getChannel()
  // 'setGlobals' fires once at boot (covers a page loaded with a non-default
  // theme already in the URL); 'globalsUpdated' fires on every toolbar change.
  channel.on('setGlobals', ({ globals }: { globals: Record<string, unknown> }) => applyTheme(globals.theme))
  channel.on('globalsUpdated', ({ globals }: { globals: Record<string, unknown> }) => applyTheme(globals.theme))
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    },

    // Kill Storybook's default canvas fill so body { background: var(--color-background) }
    // from index.css is what you actually see on CSF stories.
    backgrounds: { disable: true },

    options: {
      storySort: {
        order: [
          'Introduction',
          'Foundations',
          [
            'Colors',
            'Typography',
            'Spacing',
            'Sizing',
            'Charts',
            'Iconography',
            'Borders',
            'Depth',
            'Interaction',
            'Stacking',
            'Motion',
          ],
          'General',
          ['Button'],
          'Charts',
          ['Sparkline'],
        ],
      },
    },
  },

  // Toggles the [data-theme] override already wired up in index.css, so
  // light-dark() tokens can be previewed without changing OS preference.
  globalTypes: {
    theme: {
      description: 'Light/dark theme',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'system', icon: 'browser', title: 'System' },
          { value: 'light', icon: 'sun', title: 'Light' },
          { value: 'dark', icon: 'moon', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'system',
  },
};

export default preview;