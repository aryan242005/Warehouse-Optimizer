import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { optimizationApi } from '../services/api'
import toast from 'react-hot-toast'
import {
  Zap, Play, ChevronRight,
  GitBranch, BarChart2, Cpu, Info, CheckCircle
} from 'lucide-react'

const ALGORITHMS = [
  {
    id: 'FRACTIONAL',
    label: 'Fractional Knapsack',
    tag: 'Greedy',
    tagColor: 'emerald',
    icon: Zap,
    complexity: 'O(n log n)',
    description: 'Sorts items by profit/weight ratio and greedily takes as much of each item as possible. Items can be split — optimal for fractional loading.',
    pros: ['Fastest algorithm', 'Always achieves maximum possible space usage', 'Simple to understand'],
    cons: ['Allows item fractions — not always physically feasible'],
    color: 'emerald',
  },
  {
    id: 'DP_01',
    label: '0/1 Knapsack (DP)',
    tag: 'Dynamic Programming',
    tagColor: 'blue',
    icon: Cpu,
    complexity: 'O(n × W)',
    description: 'Bottom-up DP table stores optimal profits for all sub-capacities. Guarantees the optimal integer selection — each item is either fully included or excluded.',
    pros: ['Optimal for integer (0/1) selection', 'Guaranteed optimal solution', 'Traces back exact items chosen'],
    cons: ['Memory intensive for large capacities'],
    color: 'blue',
  },
  {
    id: 'BRANCH_AND_BOUND',
    label: 'Branch and Bound',
    tag: 'Exact Search',
    tagColor: 'purple',
    icon: GitBranch,
    complexity: 'O(2ⁿ) pruned',
    description: 'Best-first search using a priority queue. Upper bounds (via fractional relaxation) prune branches that cannot improve the current best. Optimal for 0/1 selection.',
    pros: ['Optimal exact solution', 'Effective pruning in practice', 'Shows search intelligence'],
    cons: ['Exponential worst case (mitigated by pruning)'],
    color: 'purple',
  },
]

const tagColors = {
  emerald: 'bg-emerald-500/20 text-emerald-400',
  blue:    'bg-brand-500/20 text-brand-400',
  purple:  'bg-purple-500/20 text-purple-400',
}

const borderColors = {
  emerald: 'border-emerald-500 bg-emerald-500/10 shadow-emerald-500/20',
  blue:    'border-brand-500 bg-brand-500/10 shadow-brand-500/20',
  purple:  'border-purple-500 bg-purple-500/10 shadow-purple-500/20',
}

export default function Optimizer() {
  const [selectedAlgo, setSelectedAlgo] = useState('FRACTIONAL')
  const [compareMode, setCompareMode]   = useState(false)
  const [capacity, setCapacity]         = useState(100)
  const [running, setRunning]           = useState(false)
  const [progress, setProgress]         = useState(0)
  const navigate = useNavigate()

  const runOptimization = async () => {
    if (!capacity || capacity <= 0) {
      toast.error('Enter a valid capacity')
      return
    }
    setRunning(true)
    setProgress(0)

    // Animate progress bar
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 90) { clearInterval(interval); return 90 }
        return p + Math.random() * 12
      })
    }, 150)

    try {
      let result
      if (compareMode) {
        const res = await optimizationApi.compareAll(parseFloat(capacity))
        result = { compare: res.data, mode: 'compare' }
      } else {
        const res = await optimizationApi.run({ maxCapacity: parseFloat(capacity), algorithm: selectedAlgo })
        result = { single: res.data, mode: 'single' }
      }

      clearInterval(interval)
      setProgress(100)
      setTimeout(() => {
        navigate('/results', { state: result })
      }, 600)

    } catch (err) {
      clearInterval(interval)
      setProgress(0)
      toast.error(err.response?.data?.message || 'Optimization failed. Is the backend running?')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">Algorithm Engine</h2>
        <p className="text-sm text-slate-400 mt-1">
          Configure truck capacity and select which algorithm to run.
        </p>
      </div>

      {/* Capacity Config */}
      <div className="card p-6">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-brand-400" />
          Truck / Container Setup
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Max Capacity (kg) *</label>
            <input
              type="number"
              value={capacity}
              min="1"
              step="0.5"
              onChange={e => setCapacity(e.target.value)}
              className="input text-lg font-semibold"
              placeholder="100"
            />
          </div>
          <div className="flex flex-col justify-end">
            <label className="label">Mode</label>
            <div className="flex gap-2">
              <button
                onClick={() => setCompareMode(false)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all
                  ${!compareMode ? 'bg-brand-600/20 border-brand-500 text-brand-300' : 'bg-surface-700/40 border-surface-500/40 text-slate-400 hover:border-slate-500'}`}
              >
                Single
              </button>
              <button
                onClick={() => setCompareMode(true)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all
                  ${compareMode ? 'bg-purple-600/20 border-purple-500 text-purple-300' : 'bg-surface-700/40 border-surface-500/40 text-slate-400 hover:border-slate-500'}`}
              >
                Compare All
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Algorithm Selection */}
      {!compareMode && (
        <div>
          <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand-400" />
            Select Algorithm
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ALGORITHMS.map((algo) => {
              const isSelected = selectedAlgo === algo.id
              const Icon = algo.icon
              return (
                <div
                  key={algo.id}
                  onClick={() => setSelectedAlgo(algo.id)}
                  className={`algo-card ${isSelected ? `selected ${borderColors[algo.color]}` : ''}`}
                >
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <CheckCircle className={`w-4 h-4 ${
                        algo.color === 'emerald' ? 'text-emerald-400' :
                        algo.color === 'blue'    ? 'text-brand-400'   :
                        'text-purple-400'
                      }`} />
                    </div>
                  )}
                  <div className="mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3
                      ${algo.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-400' :
                        algo.color === 'blue'    ? 'bg-brand-500/20 text-brand-400'   :
                        'bg-purple-500/20 text-purple-400'}`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${tagColors[algo.tagColor]}`}>
                      {algo.tag}
                    </span>
                  </div>

                  <h4 className="font-semibold text-white text-sm mb-1">{algo.label}</h4>
                  <p className="text-xs text-slate-500 mb-3 leading-relaxed">{algo.description}</p>

                  <div className="font-mono text-xs px-2 py-1 rounded-lg bg-surface-800/60 text-slate-400 inline-block mb-3">
                    {algo.complexity}
                  </div>

                  <div className="space-y-1">
                    {algo.pros.map(p => (
                      <p key={p} className="text-xs text-emerald-400 flex items-start gap-1.5">
                        <span className="mt-0.5">✓</span> {p}
                      </p>
                    ))}
                    {algo.cons.map(c => (
                      <p key={c} className="text-xs text-amber-500 flex items-start gap-1.5">
                        <span className="mt-0.5">⚠</span> {c}
                      </p>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {compareMode && (
        <div className="card p-5 border border-purple-500/30 bg-purple-500/5">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-purple-300">Compare All Algorithms</p>
              <p className="text-xs text-slate-400 mt-1">
                All three algorithms will run simultaneously on the given capacity.
                Results will show profits, efficiency, and selected packages side-by-side
                with comparison charts.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      {running && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-white">
              {compareMode ? 'Running all 3 algorithms…' : `Running ${ALGORITHMS.find(a => a.id === selectedAlgo)?.label}…`}
            </p>
            <span className="text-sm font-mono text-brand-400">{Math.round(progress)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Loading packages into virtual truck…
          </p>
        </div>
      )}

      {/* Run Button */}
      <div className="flex justify-end">
        <button
          onClick={runOptimization}
          disabled={running || !capacity}
          className="btn-primary text-base px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {running ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              Processing…
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              {compareMode ? 'Run Comparison' : 'Run Optimization'}
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

    </div>
  )
}
