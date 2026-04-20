import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Package, Zap, BarChart3,
  Warehouse, ChevronRight, TrendingUp
} from 'lucide-react'

const navItems = [
  { to: '/',           icon: LayoutDashboard, label: 'Dashboard',  badge: null },
  { to: '/packages',   icon: Package,         label: 'Packages',   badge: null },
  { to: '/optimizer',  icon: Zap,             label: 'Optimizer',  badge: null },
  { to: '/results',    icon: BarChart3,       label: 'Results',    badge: null },
]

export default function Sidebar() {
  return (
    <aside className="w-64 flex-shrink-0 bg-surface-800 border-r border-surface-500/30 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-surface-500/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-brand-900/50">
            <Warehouse className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-tight">Warehouse</p>
            <p className="text-xs text-brand-400 font-semibold tracking-wide">OPTIMIZER</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="px-4 mb-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">
          Navigation
        </p>
        {navItems.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1">{label}</span>
            {badge && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-brand-600 text-white">
                {badge}
              </span>
            )}
            <ChevronRight className="w-3.5 h-3.5 opacity-30" />
          </NavLink>
        ))}
      </nav>

      {/* Algorithm Info Card */}
      <div className="mx-3 mb-4 p-4 rounded-xl bg-gradient-to-br from-brand-900/60 to-surface-700/60 border border-brand-800/40">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-brand-400" />
          <span className="text-xs font-semibold text-brand-300">Algorithms</span>
        </div>
        <div className="space-y-1.5 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
            Fractional Knapsack
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-400 flex-shrink-0" />
            0/1 DP Knapsack
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0" />
            Branch &amp; Bound
          </div>
        </div>
      </div>

      {/* Version */}
      <div className="px-6 py-3 border-t border-surface-500/30">
        <p className="text-xs text-slate-600">DAA Project • v1.0.0</p>
      </div>
    </aside>
  )
}
