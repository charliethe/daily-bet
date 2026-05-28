'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Calendar, Trophy, TrendingUp, FileText, BookOpen, Settings, Cpu, Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'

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
  const [healthy, setHealthy] = useState<boolean | null>(null)

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealthy(d.success === true))
      .catch(() => setHealthy(false))
    const id = setInterval(() => {
      fetch('/api/health')
        .then((r) => r.json())
        .then((d) => setHealthy(d.success === true))
        .catch(() => setHealthy(false))
    }, 300000)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-800/80">
        <div className="flex items-center justify-between h-12 px-4 md:px-6 max-w-[1400px] mx-auto">
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-base shrink-0">
            <span className="text-emerald-500">◆</span>
            <span className="hidden sm:inline">Betting Control Room</span>
            <span className="sm:hidden">BCR</span>
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${healthy === null ? 'bg-zinc-500' : healthy ? 'bg-emerald-500' : 'bg-red-500'}`} title={healthy === null ? 'Checking...' : healthy ? 'All systems healthy' : 'Degraded'} />
          </Link>
          <button onClick={() => setOpen(!open)} className="text-zinc-400 hover:text-white md:hidden p-1">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="hidden md:flex items-center">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors relative ${
                    isActive ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {isActive && <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-emerald-500 rounded-full" />}
                  <item.icon size={14} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 top-12 z-40 bg-zinc-900/95 md:hidden">
          <div className="flex flex-col p-3 gap-1">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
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
      )}
    </>
  )
}
