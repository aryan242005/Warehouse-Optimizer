import { Sun, Moon, Bell, Search } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  '/':           { title: 'Dashboard',        subtitle: 'Overview of warehouse operations' },
  '/packages':   { title: 'Package Manager',  subtitle: 'Add, edit, and filter packages' },
  '/optimizer':  { title: 'Algorithm Engine', subtitle: 'Select and run knapsack algorithms' },
  '/results':    { title: 'Results & Charts',  subtitle: 'Visualize optimization outcomes' },
}

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const page = pageTitles[pathname] || pageTitles['/']

  return (
    <header className="flex-shrink-0 h-16 glass border-b border-surface-500/30 flex items-center px-6 gap-4">
      {/* Page info */}
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold text-white leading-none">{page.title}</h1>
        <p className="text-xs text-slate-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center rounded-xl
                     bg-surface-600/60 hover:bg-surface-500/60 border border-surface-500/40
                     text-slate-400 hover:text-white transition-all duration-200"
          title="Toggle theme"
        >
          {isDark
            ? <Sun  className="w-4 h-4" />
            : <Moon className="w-4 h-4" />
          }
        </button>

        {/* Notification */}
        <button
          className="w-9 h-9 flex items-center justify-center rounded-xl relative
                     bg-surface-600/60 hover:bg-surface-500/60 border border-surface-500/40
                     text-slate-400 hover:text-white transition-all duration-200"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-surface-500/40">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-xs font-bold">
            WO
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-white">Warehouse</p>
            <p className="text-[10px] text-slate-500">Admin</p>
          </div>
        </div>
      </div>
    </header>
  )
}
