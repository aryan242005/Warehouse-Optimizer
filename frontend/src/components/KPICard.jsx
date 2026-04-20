import { TrendingUp, TrendingDown } from 'lucide-react'

const gradients = {
  blue:   'from-brand-600/20 to-cyan-600/10  border-brand-500/30',
  purple: 'from-purple-600/20 to-pink-600/10  border-purple-500/30',
  emerald:'from-emerald-600/20 to-teal-600/10 border-emerald-500/30',
  amber:  'from-amber-600/20 to-orange-600/10 border-amber-500/30',
  red:    'from-red-600/20 to-rose-600/10     border-red-500/30',
}

const iconColors = {
  blue:   'bg-brand-600/30 text-brand-400',
  purple: 'bg-purple-600/30 text-purple-400',
  emerald:'bg-emerald-600/30 text-emerald-400',
  amber:  'bg-amber-600/30 text-amber-400',
  red:    'bg-red-600/30 text-red-400',
}

/**
 * @param {string} title
 * @param {string|number} value
 * @param {string} subtitle
 * @param {React.ReactNode} icon
 * @param {'blue'|'purple'|'emerald'|'amber'|'red'} color
 * @param {number} [trend]   positive = up, negative = down, undefined = none
 * @param {string} [unit]
 */
export default function KPICard({ title, value, subtitle, icon: Icon, color = 'blue', trend, unit }) {
  const grad  = gradients[color]  || gradients.blue
  const icCol = iconColors[color] || iconColors.blue

  return (
    <div className={`card bg-gradient-to-br ${grad} p-5 animate-slide-up`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${icCol}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg
            ${trend >= 0
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-red-500/15 text-red-400'}`}>
            {trend >= 0
              ? <TrendingUp  className="w-3 h-3" />
              : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-2xl font-bold text-white">
          {unit && <span className="text-sm text-slate-400 font-normal mr-1">{unit}</span>}
          {value ?? '—'}
        </p>
        <p className="text-sm font-semibold text-slate-300">{title}</p>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  )
}
