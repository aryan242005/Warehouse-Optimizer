import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { packagesApi, optimizationApi } from '../services/api'
import KPICard from '../components/KPICard'
import {
  Package, Weight, DollarSign, Clock, Zap,
  ArrowRight, TrendingUp, BoxSelect, Activity
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

const PriorityBadge = ({ p }) => {
  const cls = { CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low' }
  return <span className={`badge ${cls[p] || 'badge-low'}`}>{p}</span>
}

const AlgoLabel = ({ a }) => {
  const map = { FRACTIONAL: 'Fractional', DP_01: '0/1 DP', BRANCH_AND_BOUND: 'B&B' }
  return <span className="font-mono text-xs text-brand-400">{map[a] || a}</span>
}

export default function Dashboard() {
  const [stats, setStats]     = useState(null)
  const [packages, setPackages] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      packagesApi.getStats(),
      packagesApi.getAll(),
      optimizationApi.getHistory(),
    ]).then(([s, p, h]) => {
      setStats(s.data)
      setPackages(p.data.slice(0, 5))
      setHistory(h.data.slice(0, 8))
    }).finally(() => setLoading(false))
  }, [])

  // Build a mini chart from history profits
  const chartData = [...history].reverse().map((r, i) => ({
    name: `Run ${i + 1}`,
    profit: r.totalProfit,
    efficiency: r.efficiency,
  }))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-brand-600 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400">Loading dashboard…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            Welcome back 👋
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Warehouse operations overview — maximize your truck profit today.
          </p>
        </div>
        <button
          onClick={() => navigate('/optimizer')}
          className="btn-primary"
        >
          <Zap className="w-4 h-4" />
          Run Optimizer
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Packages"
          value={stats?.totalPackages ?? 0}
          subtitle="In warehouse database"
          icon={Package}
          color="blue"
        />
        <KPICard
          title="Total Weight"
          value={stats?.totalWeight ?? 0}
          unit="kg"
          subtitle="Combined package mass"
          icon={Weight}
          color="amber"
        />
        <KPICard
          title="Total Profit Pool"
          value={`₹${(stats?.totalProfit ?? 0).toLocaleString()}`}
          subtitle="Max possible profit"
          icon={DollarSign}
          color="emerald"
        />
        <KPICard
          title="Optimization Runs"
          value={stats?.totalRuns ?? history.length}
          subtitle="Runs in history"
          icon={Activity}
          color="purple"
        />
      </div>

      {/* Charts + History row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Profit trend chart */}
        <div className="card p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white">Profit Trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">Last optimization runs</p>
            </div>
            <TrendingUp className="w-4 h-4 text-brand-400" />
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2aa0f9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2aa0f9" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2c3a52" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: '#1a2236', border: '1px solid #2c3a52', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  itemStyle={{ color: '#2aa0f9' }}
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  stroke="#2aa0f9"
                  strokeWidth={2}
                  fill="url(#profitGrad)"
                  dot={{ r: 3, fill: '#2aa0f9' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-slate-500 text-sm">
              No optimization history yet. Run the optimizer first!
            </div>
          )}
        </div>

        {/* Recent Runs */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Recent Runs</h3>
            <Clock className="w-4 h-4 text-slate-500" />
          </div>
          {history.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-slate-500 text-sm text-center">
              No runs yet.<br />Run the optimizer to see results.
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-48">
              {history.map((run) => (
                <div key={run.id} className="flex items-center justify-between p-2.5 rounded-xl bg-surface-700/50 hover:bg-surface-700 transition-colors">
                  <div>
                    <AlgoLabel a={run.algorithm} />
                    <p className="text-xs text-slate-500 mt-0.5">{run.efficiency?.toFixed(1)}% efficiency</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400">₹{run.totalProfit?.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">{run.totalWeight} kg</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Packages */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white">Recent Packages</h3>
          <button onClick={() => navigate('/packages')} className="btn-secondary text-xs px-3 py-1.5">
            View All <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Weight</th>
                <th>Profit</th>
                <th>Priority</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg.id}>
                  <td className="font-medium text-white">{pkg.name}</td>
                  <td>{pkg.weight} kg</td>
                  <td className="text-emerald-400 font-semibold">₹{pkg.profit.toLocaleString()}</td>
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
