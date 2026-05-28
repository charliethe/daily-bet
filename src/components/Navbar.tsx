'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Calendar, Trophy, TrendingUp, FileText, BookOpen, Settings, Cpu, Menu, X } from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/todays-card', label: "Today's Card", icon: Calendar },
  { href: '/results', label: 'Results', icon: Trophy },
  { href: '/analytics', label: 'Analytics', icon: TrendingUp },
  { href: '/recaps', label: 'Recaps', icon: FileText },
  { href: '/rules-learned', label: 'Rules', icon: BookOpen },
  { href: '/automation', label: 'Automation', icon: Cpu },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center justify-between h-14 px-4">
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-lg">
            <span className="text-emerald-500">◆</span>
            Betting Control Room
          </Link>
          <button onClick={() => setOpen(!open)} className="text-zinc-400 hover:text-white md:hidden">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    isActive ? 'bg-emerald-600/20 text-emerald-400' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  <item.icon size={16} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 top-14 z-40 bg-zinc-900/95 md:hidden">
          <div className="flex flex-col p-4 gap-2">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                    isActive ? 'bg-emerald-600/20 text-emerald-400' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}
