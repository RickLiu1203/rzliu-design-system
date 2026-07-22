import {
  Home,
  Search,
  Settings,
  User,
  Mail,
  Bell,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Plus,
  Trash2,
  Pencil,
  Copy,
  ExternalLink,
  Download,
  Star,
  Sun,
  Moon,
  Menu,
  MoreHorizontal,
  Filter,
  Loader2,
} from 'lucide-react'

const ICONS = [
  { name: 'Home', Icon: Home },
  { name: 'Search', Icon: Search },
  { name: 'Settings', Icon: Settings },
  { name: 'User', Icon: User },
  { name: 'Mail', Icon: Mail },
  { name: 'Bell', Icon: Bell },
  { name: 'Calendar', Icon: Calendar },
  { name: 'ArrowRight', Icon: ArrowRight },
  { name: 'ArrowUpRight', Icon: ArrowUpRight },
  { name: 'ChevronDown', Icon: ChevronDown },
  { name: 'ChevronRight', Icon: ChevronRight },
  { name: 'Check', Icon: Check },
  { name: 'X', Icon: X },
  { name: 'Plus', Icon: Plus },
  { name: 'Trash2', Icon: Trash2 },
  { name: 'Pencil', Icon: Pencil },
  { name: 'Copy', Icon: Copy },
  { name: 'ExternalLink', Icon: ExternalLink },
  { name: 'Download', Icon: Download },
  { name: 'Star', Icon: Star },
  { name: 'Sun', Icon: Sun },
  { name: 'Moon', Icon: Moon },
  { name: 'Menu', Icon: Menu },
  { name: 'MoreHorizontal', Icon: MoreHorizontal },
  { name: 'Filter', Icon: Filter },
  { name: 'Loader2', Icon: Loader2 },
] as const

const STROKE_WIDTHS = [1.5, 2, 2.5] as const

export function IconGrid() {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
      {ICONS.map(({ name, Icon }) => (
        <div
          key={name}
          className="flex flex-col items-center justify-center gap-2 rounded-panel border border-border bg-surface py-4"
        >
          <Icon className="size-icon-lg text-foreground-high" strokeWidth={2} />
          <span className="font-mono text-[10px] text-foreground-low">{name}</span>
        </div>
      ))}
    </div>
  )
}

export function StrokeWidthDemo() {
  return (
    <div className="flex gap-8">
      {STROKE_WIDTHS.map((width) => (
        <div key={width} className="flex flex-col items-center gap-2">
          <Star className="text-foreground-high" style={{ width: '2.5rem', height: '2.5rem' }} strokeWidth={width} />
          <span className="font-mono text-xs text-foreground-medium">strokeWidth={width}</span>
        </div>
      ))}
    </div>
  )
}
