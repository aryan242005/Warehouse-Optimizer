import { useLocation, useNavigate } from 'react-router-dom'
import { useRef } from 'react'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import {
  Download, ArrowLeft, TrendingUp, Weight, Percent,
  Package, CheckCircle, Zap, Cpu, GitBranch, Trophy
} from 'lucide-react'

// ── Helpers ───────────────────────────────────────────────────────
const PriorityBadge = ({ p }) => {
  const cls = { CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low' }
  return <span className={`badge ${cls[p] || 'badge-low'}`}>{p}</span>
}

const ALGO_META = {
  FRACTIONAL:       { label: 'Fractional Knapsack', color: '#10b981', icon: Zap,       tag: 'Greedy' },
  DP_01:            { label: '0/1 Knapsack (DP)',    color: '#2aa0f9', icon: Cpu,       tag: 'DP'     },
  BRANCH_AND_BOUND: { label: 'Branch & Bound',       color: '#a855f7', icon: GitBranch, tag: 'B&B'    },
}

const PIE_COLORS  = ['#2aa0f9', '#1a2236']
const BAR_COLORS  = ['#10b981', '#2aa0f9', '#a855f7']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-800 border border-surface-500/50 rounded-xl p-3 shadow-xl text-xs">
      <p className="text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map(e => (
        <p key={e.name} style={{ color: e.color }}>
          {e.name}: {typeof e.value === 'number' ? `₹${e.value.toLocaleString()}` : e.value}
        </p>
      ))}
    </div>
  )
}

// ── Single Result View ─────────────────────────────────────────────
function SingleResult({ result }) {
  const meta = ALGO_META[result.algorithm] || ALGO_META.FRACTIONAL
  const Icon = meta.icon

  const pieData = [
    { name: 'Used',   value: result.totalWeight },
    { name: 'Unused', value: Math.max(0, (result.unusedCapacity || result.maxCapacity - result.totalWeight)) },
  ]

  return (
    <div className="space-y-6">
      {/* Algorithm badge + stats */}
      <div className="card p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                 style={{ background: `${meta.color}22` }}>
              <Icon className="w-6 h-6" style={{ color: meta.color }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">{meta.label}</h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                      style={{ background: `${meta.color}22`, color: meta.color }}>
                  {meta.tag}
                </span>
              </div>
              <p className="text-xs text-slate-500">{result.algorithmDescription}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-400">
              ₹{result.totalProfit?.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500">Total Profit</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          {[
            { label: 'Capacity',         value: `${result.maxCapacity} kg`,           color: 'text-white' },
            { label: 'Used Weight',       value: `${result.totalWeight} kg`,           color: 'text-amber-400' },
            { label: 'Unused',            value: `${result.unusedCapacity ?? 0} kg`,   color: 'text-slate-400' },
            { label: 'Efficiency',        value: `${result.efficiency?.toFixed(1)}%`,  color: 'text-brand-400' },
          ].map(s => (
            <div key={s.label} className="p-3 rounded-xl bg-surface-700/50 border border-surface-500/30">
              <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Loading progress bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Truck Loading Progress</span>
            <span className="text-xs font-mono" style={{ color: meta.color }}>
              {result.efficiency?.toFixed(1)}%
            </span>
          </div>
          <div className="progress-track">
            <div
              className="h-full rounded-full transition-all duration-[1.5s] ease-out"
              style={{
                width:      `${result.efficiency || 0}%`,
                background: `linear-gradient(to right, ${meta.color}, ${meta.color}88)`
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>0 kg</span>
            <span>{result.maxCapacity} kg</span>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pie */}
        <div className="card p-5">
          <h4 className="font-semibold text-white mb-4">Space Utilization</h4>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1a2236', border: '1px solid #2c3a52', borderRadius: '12px' }}
                formatter={v => [`${v} kg`]}
              />
              <Legend
                formatter={val => <span style={{ color: '#94a3b8', fontSize: 12 }}>{val}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Profit by item */}
        <div className="card p-5 lg:col-span-2">
          <h4 className="font-semibold text-white mb-4">Profit per Package</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={result.selectedPackages?.map(p => ({
                name: p.name.length > 12 ? p.name.slice(0, 12) + '…' : p.name,
                profit: p.effectiveProfit,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#2c3a52" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="profit" fill={meta.color} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Selected packages table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-surface-500/30">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <h4 className="font-semibold text-white">
              Selected Packages ({result.selectedCount})
            </h4>
          </div>
          <p className="text-sm text-slate-400">
            Exec time: <span className="text-brand-400 font-mono">{result.executionTimeMs}ms</span>
          </p>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Weight</th>
                <th>Fraction</th>
                <th>Eff. Weight</th>
                <th>Profit</th>
                <th>Eff. Profit</th>
                <th>Priority</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              {result.selectedPackages?.map((pkg) => (
                <tr key={pkg.id}>
                  <td className="font-medium text-white">{pkg.name}</td>
                  <td className="font-mono text-amber-400">{pkg.weight} kg</td>
                  <td>
                    <span className={`font-mono text-xs ${pkg.fraction < 1 ? 'text-orange-400' : 'text-emerald-400'}`}>
                      {(pkg.fraction * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="font-mono text-xs text-slate-300">{pkg.effectiveWeight} kg</td>
                  <td className="font-mono text-emerald-400">₹{pkg.profit.toLocaleString()}</td>
                  <td className="font-mono font-semibold text-emerald-400">₹{pkg.effectiveProfit.toLocaleString()}</td>
                  <td><PriorityBadge p={pkg.priority} /></td>
                  <td>
                    <span className="px-2 py-0.5 rounded-lg text-xs bg-surface-600 text-slate-300">
                      {pkg.category}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Comparison View ────────────────────────────────────────────────
function CompareResult({ data }) {
  const results = [
    { key: 'fractional',   result: data.fractional   },
    { key: 'dp01',         result: data.dp01         },
    { key: 'branchAndBound', result: data.branchAndBound },
  ].filter(r => r.result)

  const barData = results.map(({ result }) => ({
    name: ALGO_META[result.algorithm]?.label || result.algorithm,
    Profit:     result.totalProfit,
    Efficiency: result.efficiency,
    Weight:     result.totalWeight,
  }))

  const winnerAlgo = data.bestAlgorithm
  const winnerMeta = ALGO_META[winnerAlgo]

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="card p-5 border border-purple-500/30 bg-purple-500/5">
        <div className="flex items-start gap-3">
          <Trophy className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white">
              Comparison Summary — {data.maxCapacity} kg capacity
            </p>
            <p className="text-xs text-slate-400 mt-1">{data.summary}</p>
            <p className="text-xs text-amber-400 mt-2 font-semibold">
              🏆 Best 0/1 result by: {winnerMeta?.label || winnerAlgo}
            </p>
          </div>
        </div>
      </div>

      {/* Comparison bar chart */}
      <div className="card p-5">
        <h4 className="font-semibold text-white mb-4">Profit Comparison</h4>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={barData} margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2c3a52" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Profit" radius={[6, 6, 0, 0]}>
              {barData.map((_, i) => (
                <Cell key={i} fill={BAR_COLORS[i]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Efficiency comparison */}
      <div className="card p-5">
        <h4 className="font-semibold text-white mb-4">Space Efficiency Comparison</h4>
        <div className="space-y-4">
          {results.map(({ result }, i) => {
            const meta = ALGO_META[result.algorithm]
            return (
              <div key={result.algorithm}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-300">{meta?.label}</span>
                  <span className="text-sm font-mono" style={{ color: BAR_COLORS[i] }}>
                    {result.efficiency?.toFixed(1)}% — ₹{result.totalProfit?.toLocaleString()}
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="h-full rounded-full transition-all duration-[1.5s] ease-out"
                    style={{
                      width:      `${result.efficiency || 0}%`,
                      background: `linear-gradient(to right, ${BAR_COLORS[i]}, ${BAR_COLORS[i]}88)`
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Side-by-side cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {results.map(({ key, result }, i) => {
          const meta = ALGO_META[result.algorithm]
          const Icon = meta?.icon || Zap
          const isBest = result.algorithm === winnerAlgo

          return (
            <div
              key={key}
              className={`card p-5 relative ${isBest ? 'border-amber-500/40 bg-amber-500/5' : ''}`}
            >
              {isBest && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-white">
                  🏆 Best 0/1
                </div>
              )}
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                     style={{ background: `${BAR_COLORS[i]}22` }}>
                  <Icon className="w-4 h-4" style={{ color: BAR_COLORS[i] }} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{meta?.label}</p>
                  <p className="text-[10px] text-slate-500">{meta?.tag}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Profit</span>
                  <span className="text-emerald-400 font-bold">₹{result.totalProfit?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Weight Used</span>
                  <span className="text-amber-400">{result.totalWeight} kg</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Efficiency</span>
                  <span className="text-brand-400 font-mono">{result.efficiency?.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Items Selected</span>
                  <span className="text-white">{result.selectedCount}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Exec Time</span>
                  <span className="text-slate-400 font-mono">{result.executionTimeMs}ms</span>
                </div>
              </div>

              {/* Mini table */}
              <div className="mt-4 pt-4 border-t border-surface-500/30">
                <p className="text-xs font-semibold text-slate-400 mb-2">Top packages:</p>
                <div className="space-y-1">
                  {result.selectedPackages?.slice(0, 3).map(p => (
                    <div key={p.id} className="flex justify-between text-xs">
                      <span className="text-slate-400 truncate max-w-[100px]">{p.name}</span>
                      <span className="text-emerald-400 font-mono">₹{p.effectiveProfit}</span>
                    </div>
                  ))}
                  {(result.selectedCount || 0) > 3 && (
                    <p className="text-xs text-slate-600">+{result.selectedCount - 3} more…</p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Results Page ───────────────────────────────────────────────────
export default function Results() {
  const location = useLocation()
  const navigate  = useNavigate()
  const reportRef = useRef(null)
  const state     = location.state

  const exportPDF = async () => {
    if (!reportRef.current) return
    toast.loading('Generating PDF…', { id: 'pdf' })
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#111827',
        scale: 2,
        useCORS: true,
        logging: false,
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pdfW = pdf.internal.pageSize.getWidth()
      const pdfH = (canvas.height * pdfW) / canvas.width

      pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH)
      pdf.save('warehouse-optimizer-results.pdf')
      toast.success('PDF exported!', { id: 'pdf' })
    } catch {
      toast.error('PDF export failed', { id: 'pdf' })
    }
  }

  if (!state) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <Package className="w-12 h-12 text-slate-600" />
        <p className="text-slate-400 text-sm text-center">
          No results yet.<br />Run the optimizer first to see results here.
        </p>
        <button onClick={() => navigate('/optimizer')} className="btn-primary">
          Go to Optimizer
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Optimization Results</h2>
          <p className="text-sm text-slate-400 mt-1">
            {state.mode === 'compare'
              ? 'Comparison of all 3 algorithms'
              : `${ALGO_META[state.single?.algorithm]?.label || ''} results`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/optimizer')} className="btn-secondary">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button onClick={exportPDF} className="btn-primary">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Result content */}
      <div ref={reportRef}>
        {state.mode === 'single' && state.single && (
          <SingleResult result={state.single} />
        )}
        {state.mode === 'compare' && state.compare && (
          <CompareResult data={state.compare} />
        )}
      </div>

    </div>
  )
}
