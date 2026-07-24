import type { Meta, StoryObj } from '@storybook/react-vite'
import { Canvas } from './Canvas'
import { Button } from '../Button/Button'
import { Card } from '../Card/Card'

const meta = {
  title: 'Components/Canvas',
  component: Canvas,
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof Canvas>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: () => (
    <div className="h-[420px] w-full">
      <Canvas>
        <Button>Preview me</Button>
      </Canvas>
    </div>
  ),
}

export const WithCard: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="h-[420px] w-full">
      <Canvas>
        <Card className="w-72">
          <Card.Body>
            <h3 className="mb-1 text-base font-medium text-foreground-high">
              Rendered inside Canvas
            </h3>
            <p className="text-sm text-foreground-low">
              Any single component instance can be dropped in and centered.
            </p>
          </Card.Body>
        </Card>
      </Canvas>
    </div>
  ),
}

export const NoDots: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="h-[420px] w-full">
      <Canvas dots={false}>
        <Button variant="secondary">Dots disabled</Button>
      </Canvas>
    </div>
  ),
}
