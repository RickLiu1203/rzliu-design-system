import type { Meta, StoryObj } from '@storybook/react-vite'
import { Marquee } from './Marquee'
import { Card } from '../Card/Card'

interface Product {
  name: string
  description: string
}

// `Marquee` is generic over the item type -- an instantiation expression
// pins it to `Product` so Storybook's Meta/Story typing (and the Controls
// panel) knows the concrete shape instead of erasing to `unknown`.
const TypedMarquee = Marquee<Product>

const meta = {
  title: 'Components/Marquee',
  component: TypedMarquee,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof TypedMarquee>

export default meta
type Story = StoryObj<typeof meta>

const PRODUCTS: Product[] = [
  { name: 'Atlas', description: 'Infrastructure monitoring' },
  { name: 'Beacon', description: 'Realtime alerting' },
  { name: 'Cascade', description: 'Data pipelines' },
  { name: 'Delta', description: 'Feature flags' },
  { name: 'Echo', description: 'Product analytics' },
  { name: 'Forge', description: 'CI/CD automation' },
]

function renderProductCard(item: Product) {
  return (
    <Card className="w-56">
      <Card.Body>
        <h3 className="mb-1 text-base font-medium text-foreground-high">
          {item.name}
        </h3>
        <p className="text-sm text-foreground-low">{item.description}</p>
      </Card.Body>
    </Card>
  )
}

export const Playground: Story = {
  args: {
    items: PRODUCTS,
    renderItem: renderProductCard,
    direction: 'left',
    speed: 'normal',
    gap: 'md',
    pauseOnHover: true,
    edgeFade: 'md',
  },
  argTypes: {
    items: { control: false },
    renderItem: { control: false },
    direction: { control: 'radio', options: ['left', 'right'] },
    speed: { control: 'radio', options: ['slow', 'normal', 'fast'] },
    gap: { control: 'radio', options: ['sm', 'md', 'lg'] },
    edgeFade: { control: 'radio', options: ['none', 'sm', 'md', 'lg'] },
  },
  render: (args) => (
    <div className="w-[28rem]">
      <Marquee {...args} />
    </div>
  ),
}

export const Direction: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-center gap-6">
      <div>
        <p className="mb-2 text-sm text-foreground-low">Left</p>
        <div className="w-[28rem]">
          <Marquee items={PRODUCTS} renderItem={renderProductCard} direction="left" />
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm text-foreground-low">Right</p>
        <div className="w-[28rem]">
          <Marquee items={PRODUCTS} renderItem={renderProductCard} direction="right" />
        </div>
      </div>
    </div>
  ),
}

export const Speed: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-center gap-6">
      {(['slow', 'normal', 'fast'] as const).map((speed) => (
        <div key={speed}>
          <p className="mb-2 text-sm text-foreground-low capitalize">
            {speed}
          </p>
          <div className="w-[28rem]">
            <Marquee items={PRODUCTS} renderItem={renderProductCard} speed={speed} />
          </div>
        </div>
      ))}
    </div>
  ),
}

export const FewItems: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[40rem]">
      <Marquee items={PRODUCTS.slice(0, 2)} renderItem={renderProductCard} />
    </div>
  ),
}

export const PauseOnHover: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[28rem]">
      <Marquee items={PRODUCTS} renderItem={renderProductCard} />
    </div>
  ),
}

export const EdgeFade: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-center gap-6">
      {(['none', 'sm', 'md', 'lg'] as const).map((edgeFade) => (
        <div key={edgeFade}>
          <p className="mb-2 text-sm text-foreground-low capitalize">
            {edgeFade}
          </p>
          <div className="w-[28rem]">
            <Marquee
              items={PRODUCTS}
              renderItem={renderProductCard}
              edgeFade={edgeFade}
            />
          </div>
        </div>
      ))}
    </div>
  ),
}

export const ReducedMotion: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[28rem]">
      <Marquee items={PRODUCTS} renderItem={renderProductCard} />
    </div>
  ),
}
