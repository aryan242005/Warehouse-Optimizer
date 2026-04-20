import { useEffect, useState } from 'react'
import { packagesApi } from '../services/api'
import toast from 'react-hot-toast'
import {
  Plus, Search, Pencil, Trash2, Filter,
  Package, ChevronUp, ChevronDown, X
} from 'lucide-react'

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const CATEGORIES = ['Electronics', 'Safety', 'Furniture', 'Fragile', 'Tools', 'Medical', 'Textiles', 'Chemicals', 'Automotive', 'Food', 'Construction', 'Electrical', 'Other']

const EMPTY_FORM = { name: '', weight: '', profit: '', priority: 'MEDIUM', category: 'Electronics' }

const PriorityBadge = ({ p }) => {
  const cls = { CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low' }
  return <span className={`badge ${cls[p] || 'badge-low'}`}>{p}</span>
}

function PackageModal({ pkg, onClose, onSave }) {
  const [form, setForm] = useState(pkg || EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.weight || !form.profit) {
      toast.error('Please fill all required fields')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, weight: parseFloat(form.weight), profit: parseFloat(form.profit) }
      if (pkg?.id) {
        await packagesApi.update(pkg.id, payload)
        toast.success('Package updated!')
      } else {
        await packagesApi.create(payload)
        toast.success('Package added!')
      }
      onSave()
      onClose()
    } catch {
      toast.error('Failed to save package')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card p-6 w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">
            {pkg?.id ? 'Edit Package' : 'Add New Package'}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-surface-600 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Package Name *</label>
            <input name="name" value={form.name} onChange={handle} className="input" placeholder="e.g. Industrial Monitor" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Weight (kg) *</label>
              <input name="weight" type="number" step="0.1" min="0.1" value={form.weight} onChange={handle} className="input" placeholder="12.5" required />
            </div>
            <div>
              <label className="label">Profit (₹) *</label>
              <input name="profit" type="number" step="0.01" min="0" value={form.profit} onChange={handle} className="input" placeholder="850" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Priority</label>
              <select name="priority" value={form.priority} onChange={handle} className="select">
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select name="category" value={form.category} onChange={handle} className="select">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Profit density preview */}
          {form.weight && form.profit && (
            <div className="p-3 rounded-xl bg-surface-700/50 border border-surface-500/30">
              <p className="text-xs text-slate-400">
                Profit density:{' '}
                <span className="text-brand-400 font-semibold font-mono">
                  ₹{(parseFloat(form.profit) / parseFloat(form.weight)).toFixed(2)} / kg
                </span>
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving…' : pkg?.id ? 'Update' : 'Add Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Packages() {
  const [packages, setPackages] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [filterPriority, setFilterPriority] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [sortBy, setSortBy]     = useState('id')
  const [sortDir, setSortDir]   = useState('asc')
  const [modal, setModal]       = useState(null) // null | 'add' | package obj

  const loadPackages = async () => {
    setLoading(true)
    try {
      const res = await packagesApi.getAll()
      setPackages(res.data)
    } catch {
      toast.error('Failed to load packages')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadPackages() }, [])

  useEffect(() => {
    let data = [...packages]
    if (search)          data = data.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    if (filterPriority)  data = data.filter(p => p.priority === filterPriority)
    if (filterCategory)  data = data.filter(p => p.category === filterCategory)

    data.sort((a, b) => {
      const va = a[sortBy], vb = b[sortBy]
      if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      return sortDir === 'asc' ? va - vb : vb - va
    })
    setFiltered(data)
  }, [packages, search, filterPriority, filterCategory, sortBy, sortDir])

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('asc') }
  }

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return null
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 inline ml-1" />
      : <ChevronDown className="w-3 h-3 inline ml-1" />
  }

  const deletePackage = async (id) => {
    if (!confirm('Delete this package?')) return
    try {
      await packagesApi.delete(id)
      toast.success('Package deleted')
      loadPackages()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const clearFilters = () => { setSearch(''); setFilterPriority(''); setFilterCategory('') }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Package Manager</h2>
          <p className="text-sm text-slate-400 mt-1">
            {filtered.length} of {packages.length} packages shown
          </p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Package
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search packages…"
              className="input pl-9"
            />
          </div>
          <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="select w-36">
            <option value="">All priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="select w-40">
            <option value="">All categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {(search || filterPriority || filterCategory) && (
            <button onClick={clearFilters} className="btn-secondary text-xs px-3 py-2">
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-8 h-8 rounded-full border-4 border-brand-600 border-t-transparent animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2">
            <Package className="w-8 h-8 text-slate-600" />
            <p className="text-slate-500 text-sm">No packages found</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('id')}        className="cursor-pointer select-none">ID <SortIcon col="id" /></th>
                  <th onClick={() => toggleSort('name')}      className="cursor-pointer select-none">Name <SortIcon col="name" /></th>
                  <th onClick={() => toggleSort('weight')}    className="cursor-pointer select-none">Weight <SortIcon col="weight" /></th>
                  <th onClick={() => toggleSort('profit')}    className="cursor-pointer select-none">Profit <SortIcon col="profit" /></th>
                  <th>Density</th>
                  <th onClick={() => toggleSort('priority')}  className="cursor-pointer select-none">Priority <SortIcon col="priority" /></th>
                  <th onClick={() => toggleSort('category')}  className="cursor-pointer select-none">Category <SortIcon col="category" /></th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((pkg) => (
                  <tr key={pkg.id}>
                    <td>
                      <span className="font-mono text-xs text-slate-500">#{pkg.id}</span>
                    </td>
                    <td className="font-medium text-white">{pkg.name}</td>
                    <td>
                      <span className="font-mono text-amber-400">{pkg.weight} kg</span>
                    </td>
                    <td>
                      <span className="font-mono text-emerald-400 font-semibold">₹{pkg.profit.toLocaleString()}</span>
                    </td>
                    <td>
                      <span className="font-mono text-xs text-brand-400">
                        ₹{(pkg.profit / pkg.weight).toFixed(2)}/kg
                      </span>
                    </td>
                    <td><PriorityBadge p={pkg.priority} /></td>
                    <td>
                      <span className="px-2 py-0.5 rounded-lg text-xs bg-surface-600 text-slate-300">
                        {pkg.category}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setModal(pkg)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg
                                     bg-brand-600/20 hover:bg-brand-600/40 text-brand-400 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deletePackage(pkg.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg
                                     bg-red-600/20 hover:bg-red-600/40 text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <PackageModal
          pkg={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={loadPackages}
        />
      )}
    </div>
  )
}
