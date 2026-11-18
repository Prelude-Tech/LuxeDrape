import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, PlusCircle, Package, LogOut, Sparkles,
  Upload, X, Edit2, Trash2, BarChart3, Eye, ShieldCheck, Tag,
  CheckCircle2, AlertCircle, RefreshCw
} from 'lucide-react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import SeoHead from '../../components/seo/SeoHead'
import api from '../../lib/api'
import { notifyCatalogUpdated } from '../../lib/broadcast'

const CATEGORIES = ['Men', 'Women', 'Kids', 'Unisex']
const SUB_CATEGORIES = ['Shirt','Pant','Jacket','Dress','Skirt','Shorts','Hoodie','Blazer','Kurta','Saree','Lehenga','T-Shirt','Jeans','Suit','Leggings','Sweatshirt']
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'Free Size']
const formatPrice = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p)

const EMPTY_FORM = {
  product_name: '', description: '', category: 'Women', sub_category: 'Dress',
  price: '', sizes_available: ['M', 'L'], fabric: 'Pure Raw Silk', product_number: '', is_active: true,
}

function StatCard({ label, value, icon: Icon, accent = 'gold', subtext }) {
  const accentStyles = {
    gold: 'bg-[#C16B45]/15 text-[#E9DCC5] border-[#C16B45]/30',
    dark: 'bg-[#211B1B] text-[#E9DCC5] border-[#3A342E]',
    emerald: 'bg-[#1E6744]/15 text-[#2E8B57] border-[#1E6744]/30',
  }

  return (
    <div className="bg-[#FFFCF6] rounded-3xl p-6 border border-[#D5C7B0] shadow-[0_4px_20px_rgba(28,25,23,0.03)] flex items-center justify-between">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#645B51] mb-1">{label}</p>
        <p className="text-3xl font-serif font-bold text-[#211B1B]">{value ?? '—'}</p>
        {subtext && <p className="text-xs text-[#645B51] mt-1 font-light">{subtext}</p>}
      </div>
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${accentStyles[accent] || accentStyles.gold}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  )
}

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-[#211B1B]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[#FFFCF6] rounded-3xl p-8 max-w-sm w-full border border-[#D5C7B0] shadow-2xl"
      >
        <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mb-4 text-red-600">
          <Trash2 className="w-6 h-6" />
        </div>
        <h3 className="font-serif font-semibold text-xl text-[#211B1B] mb-2">Confirm Archival</h3>
        <p className="text-[#645B51] text-xs leading-relaxed mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#CFC2AC] text-xs uppercase tracking-wider font-semibold text-[#211B1B] hover:bg-[#E9DCC5] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer shadow-sm"
          >
            Delete Item
          </button>
        </div>
      </motion.div>
    </div>
  )
}

function EditModal({ product, onClose, onSaved }) {
  const [form, setForm] = useState({
    product_name: product.product_name,
    description: product.description,
    category: product.category,
    sub_category: product.sub_category,
    price: product.price,
    sizes_available: product.sizes_available || [],
    fabric: product.fabric,
    is_active: product.is_active,
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(product.image_path)
  const [saving, setSaving] = useState(false)

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const toggleSize = (size) => {
    setForm(f => ({
      ...f,
      sizes_available: f.sizes_available.includes(size)
        ? f.sizes_available.filter(s => s !== size)
        : [...f.sizes_available, size]
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'sizes_available') fd.append(k, JSON.stringify(v))
        else fd.append(k, v)
      })
      if (imageFile) fd.append('image', imageFile)
      await api.put(`/products/${product._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Silhouette updated in catalog!')
      notifyCatalogUpdated('product_updated', { id: product._id })
      onSaved()
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.map(e => e.message).join(', ') || 'Update failed'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-[#211B1B]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[#FFFCF6] rounded-3xl p-8 w-full max-w-lg border border-[#D5C7B0] shadow-2xl my-6"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#D5C7B0] mb-6">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[0.24em] text-[#C16B45] block">
              Atelier Product Editing
            </span>
            <h3 className="text-2xl font-serif font-semibold text-[#211B1B]">
              {product.product_name}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-[#645B51] hover:text-[#211B1B] hover:bg-[#E9DCC5]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          {imagePreview && (
            <div className="relative rounded-2xl overflow-hidden aspect-[16/9] border border-[#E5DFD4] bg-[#E9DCC5]">
              <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
            </div>
          )}

          <label className="block">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-1.5 block">
              Replace Garment Visual
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
              className="block w-full text-xs text-[#645B51] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:uppercase file:tracking-wider file:bg-[#211B1B] file:text-[#E9DCC5] hover:file:opacity-90"
            />
          </label>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-1">
              Garment Title
            </label>
            <input
              type="text"
              value={form.product_name}
              onChange={e => setForm(f => ({ ...f, product_name: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFC2AC] text-sm focus:outline-none focus:border-[#C16B45]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-1">
                Valuation (₹)
              </label>
              <input
                type="number"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFC2AC] text-sm focus:outline-none focus:border-[#C16B45]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-1">
                Fabric Spec
              </label>
              <input
                type="text"
                value={form.fabric}
                onChange={e => setForm(f => ({ ...f, fabric: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFC2AC] text-sm focus:outline-none focus:border-[#C16B45]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-1">
              Atelier Narrative
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFC2AC] text-sm focus:outline-none focus:border-[#C16B45] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFC2AC] text-xs font-semibold focus:outline-none focus:border-[#C16B45]"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-1">
                Silhouette
              </label>
              <select
                value={form.sub_category}
                onChange={e => setForm(f => ({ ...f, sub_category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFC2AC] text-xs font-semibold focus:outline-none focus:border-[#C16B45]"
              >
                {SUB_CATEGORIES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-[#211B1B] mb-2">
              Size Matrix
            </label>
            <div className="flex flex-wrap gap-2">
              {SIZES.map(size => (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    form.sizes_available.includes(size)
                      ? 'bg-[#211B1B] text-[#E9DCC5]'
                      : 'border border-[#CFC2AC] text-[#645B51] hover:bg-[#E9DCC5]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6 pt-4 border-t border-[#D5C7B0]">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#CFC2AC] text-xs uppercase tracking-wider font-semibold text-[#211B1B] hover:bg-[#E9DCC5] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#211B1B] hover:bg-[#4F212B] text-[#E9DCC5] text-xs uppercase tracking-wider font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {saving ? 'Updating...' : 'Commit Changes'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function MasterDashboard() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('add')
  const [products, setProducts] = useState([])
  const [stats, setStats] = useState(null)
  const [productsLoading, setProductsLoading] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editTarget, setEditTarget] = useState(null)
  const fileInputRef = useRef()

  const fetchProducts = async () => {
    setProductsLoading(true)
    try {
      const res = await api.get('/products', { params: { limit: 100 } })
      setProducts(res.data.data || [])
    } catch { /* silent */ } finally { setProductsLoading(false) }
  }

  const fetchStats = async () => {
    try {
      const res = await api.get('/products/stats')
      setStats(res.data.data)
    } catch { /* silent */ }
  }

  useEffect(() => { fetchProducts(); fetchStats() }, [])

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result)
    reader.readAsDataURL(file)
  }

  const toggleSize = (size) => {
    setForm(f => ({
      ...f,
      sizes_available: f.sizes_available.includes(size)
        ? f.sizes_available.filter(s => s !== size)
        : [...f.sizes_available, size]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!imageFile) { toast.error('Please upload an authentic product photo'); return }
    setSubmitting(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'sizes_available') fd.append(k, JSON.stringify(v))
        else fd.append(k, String(v))
      })
      fd.append('image', imageFile)
      await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Garment registered to Luxe Drape Catalog!')
      notifyCatalogUpdated('product_created')
      setForm(EMPTY_FORM)
      setImageFile(null)
      setImagePreview(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      fetchProducts()
      fetchStats()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.map(e => e.message).join(', ') || 'Failed to add garment'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await api.delete(`/products/${deleteTarget._id}`)
      toast.success('Garment removed from catalog')
      notifyCatalogUpdated('product_deleted', { id: deleteTarget._id })
      setDeleteTarget(null)
      fetchProducts()
      fetchStats()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  const NAV = [
    { key: 'add', label: 'Add Silhouette', icon: PlusCircle },
    { key: 'products', label: 'Atelier Roster', icon: Package },
    { key: 'stats', label: 'Analytics & Stats', icon: BarChart3 },
  ]

  return (
    <div className="min-h-screen bg-[#E9DCC5] flex flex-col lg:flex-row">
      <SeoHead title="Master Admin Studio" path="/admin/dashboard" noIndex />
      {/* Atelier Sidebar */}
      <aside className="w-full lg:w-64 bg-[#211B1B] text-[#E9DCC5] flex flex-col lg:min-h-screen lg:fixed lg:left-0 lg:top-0 lg:bottom-0 z-30 border-b lg:border-b-0 lg:border-r border-[#332A2A]">
        <div className="p-6 border-b border-[#332A2A]">
          <Link to="/" className="inline-block">
            <img src="/assets/brand/logo-wordmark-light.svg" alt="LuxeDrape" className="h-8 w-auto" />
          </Link>

          <div className="mt-5 p-3 rounded-[10px] bg-[#2B2323] border border-[#332A2A]">
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#E2A284]">Active Session</p>
            <p className="font-semibold text-sm text-[#FFFCF6] truncate">{user?.username}</p>
            <div className="inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-[4px] bg-[#682E3B] border border-[#E9DCC5]/25 text-[#FFFCF6] text-[10px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3" /> Master Admin
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {NAV.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`w-full min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-[8px] text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === key
                  ? 'bg-[#682E3B] text-[#FFFCF6] font-bold shadow-sm'
                  : 'text-[#CFC5B7] hover:bg-[#2B2323] hover:text-[#FFFCF6]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}

          <div className="pt-4 border-t border-[#332A2A] mt-6">
            <Link
              to="/"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold uppercase tracking-wider text-[#A8A196] hover:bg-[#211B1B] hover:text-[#E9DCC5] transition-colors"
            >
              <Eye className="w-4 h-4 text-[#C16B45]" />
              <span>View Storefront</span>
            </Link>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold uppercase tracking-wider text-[#DC2626] hover:bg-[#2A1616] transition-colors mt-1 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 lg:ml-64 p-4 sm:p-8 lg:p-10 min-h-screen">
        <AnimatePresence mode="wait">
          {/* TAB 1: ADD PRODUCT */}
          {activeTab === 'add' && (
            <motion.div key="add" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="mb-8 pb-4 border-b border-[#D5C7B0] flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase font-bold tracking-[0.24em] text-[#C16B45] mb-1">
                    Catalog Registration
                  </p>
                  <h1 className="text-3xl font-serif font-medium text-[#211B1B]">
                    Register New Atelier Silhouette
                  </h1>
                </div>
                <span className="text-xs text-[#645B51] font-mono bg-[#FFFCF6] px-3 py-1.5 rounded-full border border-[#CFC2AC]">
                  Master Admin Clearance
                </span>
              </div>

              <form onSubmit={handleSubmit} className="bg-[#FFFCF6] rounded-3xl p-8 sm:p-10 border border-[#D5C7B0] shadow-[0_4px_24px_rgba(28,25,23,0.03)] max-w-3xl space-y-6">
                {/* Image upload zone */}
                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider text-[#211B1B] mb-2.5">
                    High-Resolution Garment Photography *
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-[#CFC2AC] rounded-3xl p-8 text-center cursor-pointer hover:border-[#C16B45] hover:bg-[#E9DCC5] transition-all group bg-[#FFFCF6]"
                  >
                    {imagePreview ? (
                      <div className="relative inline-block">
                        <img src={imagePreview} alt="preview" className="w-40 h-52 object-cover rounded-2xl mx-auto shadow-md" />
                        <span className="text-xs text-[#C16B45] block mt-2 font-medium">Click to choose another photo</span>
                      </div>
                    ) : (
                      <div className="text-[#645B51] group-hover:text-[#211B1B] transition-colors py-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#F4EDE0] border border-[#CFC2AC] flex items-center justify-center mx-auto mb-3 text-[#C16B45]">
                          <Upload className="w-6 h-6" />
                        </div>
                        <p className="font-serif text-lg text-[#211B1B]">Select garment image from device</p>
                        <p className="text-xs text-[#645B51] mt-1 font-mono">Accepts JPG, PNG, WEBP (Max 5MB)</p>
                      </div>
                    )}
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={() => { setImagePreview(null); setImageFile(null); if (fileInputRef.current) fileInputRef.current.value = '' }}
                      className="mt-2 text-xs text-[#DC2626] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Remove current selection
                    </button>
                  )}
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[
                    { label: 'Garment Name *', key: 'product_name', type: 'text', placeholder: 'e.g. Raw Mulberry Silk Anarkali' },
                    { label: 'Product SKU (Optional)', key: 'product_number', type: 'text', placeholder: 'Auto-indexed if left empty' },
                    { label: 'Atelier Price (₹) *', key: 'price', type: 'number', placeholder: '14999' },
                    { label: 'Fabric / Weave *', key: 'fabric', type: 'text', placeholder: 'e.g. 100% Banarasi Silk' },
                  ].map(({ label, key, type, placeholder }) => (
                    <div key={key}>
                      <label className="block text-xs uppercase font-bold tracking-wider text-[#211B1B] mb-1.5">
                        {label}
                      </label>
                      <input
                        type={type}
                        value={form[key]}
                        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                        placeholder={placeholder}
                        required={label.includes('*')}
                        min={type === 'number' ? 0 : undefined}
                        className="w-full px-4 py-3 rounded-xl border border-[#CFC2AC] text-sm focus:outline-none focus:border-[#C16B45] focus:ring-2 focus:ring-[#C16B45]/15 transition-all text-[#211B1B] bg-[#E9DCC5]"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider text-[#211B1B] mb-1.5">
                    Atelier Narrative & Specifications *
                  </label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    rows={3}
                    placeholder="Provide details on styling, drape, occasion and maintenance..."
                    required
                    className="w-full px-4 py-3 rounded-xl border border-[#CFC2AC] text-sm focus:outline-none focus:border-[#C16B45] focus:ring-2 focus:ring-[#C16B45]/15 transition-all text-[#211B1B] bg-[#E9DCC5] resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider text-[#211B1B] mb-1.5">
                      Target Collection *
                    </label>
                    <select
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-[#CFC2AC] text-xs font-semibold focus:outline-none focus:border-[#C16B45] bg-[#E9DCC5]"
                    >
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider text-[#211B1B] mb-1.5">
                      Garment Silhouette *
                    </label>
                    <select
                      value={form.sub_category}
                      onChange={e => setForm(f => ({ ...f, sub_category: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-[#CFC2AC] text-xs font-semibold focus:outline-none focus:border-[#C16B45] bg-[#E9DCC5]"
                    >
                      {SUB_CATEGORIES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider text-[#211B1B] mb-2.5">
                    Available Sizes in Atelier Inventory
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SIZES.map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          form.sizes_available.includes(size)
                            ? 'bg-[#211B1B] text-[#E9DCC5] shadow-2xs'
                            : 'border border-[#CFC2AC] bg-[#E9DCC5] text-[#645B51] hover:border-[#211B1B]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#211B1B] hover:bg-[#4F212B] text-[#E9DCC5] font-semibold py-4 rounded-2xl transition-all shadow-[0_4px_20px_rgba(28,25,23,0.15)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-xs uppercase tracking-wider"
                >
                  {submitting ? (
                    <>
                      <motion.div className="w-4 h-4 border-2 border-[#E9DCC5]/30 border-t-[#E9DCC5] rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                      <span>Transmitting to Database...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" />
                      <span>Commit Silhouette to Catalog</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          )}

          {/* TAB 2: ALL PRODUCTS ROSTER */}
          {activeTab === 'products' && (
            <motion.div key="products" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#D5C7B0]">
                <div>
                  <p className="text-xs uppercase font-bold tracking-[0.24em] text-[#C16B45] mb-1">
                    Inventory Overview
                  </p>
                  <h1 className="text-3xl font-serif font-medium text-[#211B1B]">
                    Atelier Master Roster ({products.length})
                  </h1>
                </div>
                <button
                  onClick={fetchProducts}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFFCF6] border border-[#CFC2AC] text-xs font-semibold uppercase tracking-wider text-[#211B1B] hover:border-[#C16B45] transition-all shadow-2xs cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#C16B45]" />
                  <span>Refresh Index</span>
                </button>
              </div>

              {productsLoading ? (
                <div className="flex items-center justify-center py-24">
                  <motion.div className="w-8 h-8 border-2 border-[#C16B45]/20 border-t-[#C16B45] rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                </div>
              ) : (
                <div className="bg-[#FFFCF6] rounded-3xl border border-[#D5C7B0] shadow-[0_4px_24px_rgba(28,25,23,0.03)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#E9DCC5] bg-[#FFFCF6]">
                          {['Silhouette', 'Title & SKU', 'Category', 'Price', 'Sizes', 'Status', 'Actions'].map(h => (
                            <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wider text-[#645B51] px-5 py-4">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E9DCC5]">
                        {products.map(product => (
                          <motion.tr key={product._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-[#E9DCC5] transition-colors">
                            <td className="px-5 py-4">
                              <div className="w-12 h-14 rounded-xl overflow-hidden bg-[#E9DCC5] border border-[#E5DFD4]">
                                {product.image_path ? (
                                  <img src={product.image_path} alt={product.product_name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-xs text-[#645B51]">N/A</div>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-serif font-semibold text-[#211B1B] text-base line-clamp-1">{product.product_name}</p>
                              <p className="text-[10px] text-[#C16B45] font-mono">{product.product_number}</p>
                              <p className="text-xs text-[#645B51]">{product.sub_category} &bull; {product.fabric}</p>
                            </td>
                            <td className="px-5 py-4">
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F4EDE0] border border-[#E5DFD4] text-[#211B1B] px-2.5 py-1 rounded-full">
                                {product.category}
                              </span>
                            </td>
                            <td className="px-5 py-4 font-serif font-bold text-base text-[#211B1B]">{formatPrice(product.price)}</td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-1 max-w-[140px]">
                                {(product.sizes_available || []).slice(0, 3).map(s => (
                                  <span key={s} className="text-[9px] font-mono border border-[#CFC2AC] bg-[#E9DCC5] px-1.5 py-0.5 rounded text-[#211B1B]">{s}</span>
                                ))}
                                {(product.sizes_available || []).length > 3 && (
                                  <span className="text-[9px] text-[#645B51]">+{product.sizes_available.length - 3}</span>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                                product.is_active
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-red-50 text-red-700 border border-red-200'
                              }`}>
                                {product.is_active ? 'Active' : 'Archived'}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => setEditTarget(product)}
                                  className="p-2 hover:bg-[#E9DCC5] rounded-xl text-[#211B1B] hover:text-[#C16B45] transition-colors cursor-pointer"
                                  title="Edit Garment"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(product)}
                                  className="p-2 hover:bg-red-50 rounded-xl text-[#DC2626] transition-colors cursor-pointer"
                                  title="Delete Garment"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                    {products.length === 0 && (
                      <div className="text-center py-20 text-[#645B51]">
                        <Package className="w-12 h-12 mx-auto mb-3 opacity-40 text-[#C16B45]" />
                        <p className="font-serif text-lg">No garments indexed in database yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 3: STATS */}
          {activeTab === 'stats' && (
            <motion.div key="stats" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="mb-8 pb-4 border-b border-[#D5C7B0]">
                <p className="text-xs uppercase font-bold tracking-[0.24em] text-[#C16B45] mb-1">
                  Atelier Metrics
                </p>
                <h1 className="text-3xl font-serif font-medium text-[#211B1B]">
                  Executive Analytics & Performance
                </h1>
              </div>

              {stats ? (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <StatCard label="Total Silhouettes" value={stats.summary.total} icon={Package} accent="dark" subtext="All indexed pieces" />
                    <StatCard label="Active Catalog" value={stats.summary.active} icon={CheckCircle2} accent="emerald" subtext="Currently displayed" />
                    <StatCard label="Archived / Inactive" value={stats.summary.inactive} icon={AlertCircle} accent="gold" subtext="Hidden items" />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* By Category */}
                    <div className="bg-[#FFFCF6] rounded-3xl p-8 border border-[#D5C7B0] shadow-[0_4px_24px_rgba(28,25,23,0.03)]">
                      <h2 className="font-serif font-semibold text-xl text-[#211B1B] mb-6">
                        Distribution by Collection
                      </h2>
                      <div className="space-y-4">
                        {stats.byCategory.map(cat => (
                          <div key={cat._id} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#211B1B]">
                              <span>{cat._id}</span>
                              <span className="font-mono text-[#211B1B]">{cat.count} items</span>
                            </div>
                            <div className="w-full bg-[#E9DCC5] rounded-full h-2.5 overflow-hidden border border-[#D5C7B0]">
                              <div
                                className="bg-gradient-to-r from-[#E9DCC5] to-[#C16B45] h-full rounded-full transition-all duration-500"
                                style={{ width: `${(cat.count / (stats.summary.total || 1)) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Items */}
                    <div className="bg-[#FFFCF6] rounded-3xl p-8 border border-[#D5C7B0] shadow-[0_4px_24px_rgba(28,25,23,0.03)]">
                      <h2 className="font-serif font-semibold text-xl text-[#211B1B] mb-6">
                        Recently Registered Silhouettes
                      </h2>
                      <div className="space-y-3">
                        {stats.recentProducts.map(p => (
                          <div key={p._id} className="flex items-center gap-3.5 p-2 rounded-2xl hover:bg-[#E9DCC5] transition-colors">
                            <div className="w-11 h-13 rounded-xl overflow-hidden bg-[#E9DCC5] border border-[#CFC2AC] flex-shrink-0">
                              {p.image_path ? (
                                <img src={p.image_path} alt={p.product_name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-[#645B51]">Luxe</div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-serif font-medium text-[#211B1B] text-sm truncate">{p.product_name}</p>
                              <p className="text-xs text-[#645B51]">{p.category} &bull; <span className="font-mono text-[#C16B45]">{formatPrice(p.price)}</span></p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center py-24">
                  <motion.div className="w-8 h-8 border-2 border-[#C16B45]/20 border-t-[#C16B45] rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Confirmation & Edit Modals */}
      {deleteTarget && (
        <ConfirmModal
          message={`Are you certain you wish to archive "${deleteTarget.product_name}"? It will be removed from customer view.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {editTarget && (
        <EditModal product={editTarget} onClose={() => setEditTarget(null)} onSaved={fetchProducts} />
      )}
    </div>
  )
}
