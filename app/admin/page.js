'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, LogOut, ExternalLink } from 'lucide-react'

const TOKEN_KEY = 'vc_admin_token'

const emptyForm = {
  name: '', shortDescription: '', longOverview: '', pricingType: 'one-time',
  price: '', currency: 'USD', thumbnail: '', checkoutLink: '',
  featuresText: '', specsText: '', screenshotsText: '',
}

function toForm(p) {
  return {
    name: p.name || '', shortDescription: p.shortDescription || '', longOverview: p.longOverview || '',
    pricingType: p.pricingType || 'one-time', price: String(p.price ?? ''), currency: p.currency || 'USD',
    thumbnail: p.thumbnail || '', checkoutLink: p.checkoutLink || '',
    featuresText: (p.features || []).join('\n'),
    specsText: (p.specs || []).map((s) => `${s.label}: ${s.value}`).join('\n'),
    screenshotsText: (p.screenshots || []).join('\n'),
  }
}

function fromForm(f) {
  return {
    name: f.name, shortDescription: f.shortDescription, longOverview: f.longOverview,
    pricingType: f.pricingType, price: Number(f.price) || 0, currency: f.currency,
    thumbnail: f.thumbnail, checkoutLink: f.checkoutLink,
    features: f.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
    specs: f.specsText.split('\n').map((s) => s.trim()).filter(Boolean).map((line) => {
      const idx = line.indexOf(':')
      if (idx === -1) return { label: line, value: '' }
      return { label: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() }
    }),
    screenshots: f.screenshotsText.split('\n').map((s) => s.trim()).filter(Boolean),
  }
}

function LoginScreen({ onLogin }) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem(TOKEN_KEY, data.token)
        onLogin(data.token)
        toast.success('Welcome back.')
      } else {
        toast.error('Invalid password.')
      }
    } catch {
      toast.error('Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <form onSubmit={submit} className="w-full max-w-sm border border-border bg-card p-8">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rotate-45 border border-foreground" />
          <span className="font-mono text-sm uppercase tracking-[0.25em]">VectorCraft</span>
        </div>
        <h1 className="mt-6 text-xl font-semibold tracking-swiss">Admin access</h1>
        <p className="mt-2 text-sm text-muted-foreground">Enter the password to manage the utility catalog.</p>
        <div className="mt-6 space-y-2">
          <Label htmlFor="pw" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Password</Label>
          <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" autoFocus />
        </div>
        <Button type="submit" disabled={loading} className="mt-6 w-full">{loading ? 'Checking\u2026' : 'Enter dashboard'}</Button>
        <Link href="/" className="mt-4 block text-center font-mono text-xs text-muted-foreground underline">Back to site</Link>
      </form>
    </div>
  )
}

function ProductForm({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState(initial)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Product Name</Label>
          <Input value={form.name} onChange={set('name')} placeholder="PixelForge" />
        </div>
        <div className="space-y-2">
          <Label>Thumbnail Image URL</Label>
          <Input value={form.thumbnail} onChange={set('thumbnail')} placeholder="https://\u2026" />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Short Description</Label>
        <Input value={form.shortDescription} onChange={set('shortDescription')} placeholder="One line pitch" />
      </div>

      <div className="space-y-2">
        <Label>Long Technical Overview</Label>
        <Textarea rows={5} value={form.longOverview} onChange={set('longOverview')} placeholder="Full technical description\u2026" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>Pricing Type</Label>
          <Select value={form.pricingType} onValueChange={(v) => setForm((f) => ({ ...f, pricingType: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="one-time">One-Time Fee</SelectItem>
              <SelectItem value="subscription">Monthly Subscription</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Price</Label>
          <Input type="number" value={form.price} onChange={set('price')} placeholder="29" />
        </div>
        <div className="space-y-2">
          <Label>Currency</Label>
          <Input value={form.currency} onChange={set('currency')} placeholder="USD" />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Checkout Link (Stripe Payment Link)</Label>
        <Input value={form.checkoutLink} onChange={set('checkoutLink')} placeholder="https://buy.stripe.com/\u2026" />
      </div>

      <div className="space-y-2">
        <Label>Features <span className="text-muted-foreground">(one per line)</span></Label>
        <Textarea rows={4} value={form.featuresText} onChange={set('featuresText')} placeholder={"Fully offline\nMulti-core batch processing"} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Specifications <span className="text-muted-foreground">(label: value)</span></Label>
          <Textarea rows={4} value={form.specsText} onChange={set('specsText')} placeholder={"Platform: macOS, Windows\nLicense: Lifetime"} />
        </div>
        <div className="space-y-2">
          <Label>Screenshot URLs <span className="text-muted-foreground">(one per line)</span></Label>
          <Textarea rows={4} value={form.screenshotsText} onChange={set('screenshotsText')} placeholder={"https://\u2026\nhttps://\u2026"} />
        </div>
      </div>

      <DialogFooter className="pt-2">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button onClick={() => onSubmit(form)}>Save product</Button>
      </DialogFooter>
    </div>
  )
}

export default function AdminPage() {
  const [token, setToken] = useState(null)
  const [ready, setReady] = useState(false)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null) // product or null (create)

  useEffect(() => {
    const t = localStorage.getItem(TOKEN_KEY)
    if (t) setToken(t)
    setReady(true)
  }, [])

  const load = useCallback(() => {
    setLoading(true)
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { if (token) load() }, [token, load])

  const authHeaders = { 'Content-Type': 'application/json', 'x-admin-token': token }

  const openCreate = () => { setEditing(null); setDialogOpen(true) }
  const openEdit = (p) => { setEditing(p); setDialogOpen(true) }

  const handleSubmit = async (form) => {
    const payload = fromForm(form)
    if (!payload.name) { toast.error('Name is required.'); return }
    try {
      if (editing) {
        const res = await fetch(`/api/products/${editing.id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify(payload) })
        if (!res.ok) throw new Error()
        toast.success('Product updated.')
      } else {
        const res = await fetch('/api/products', { method: 'POST', headers: authHeaders, body: JSON.stringify(payload) })
        if (!res.ok) throw new Error()
        toast.success('Product created.')
      }
      setDialogOpen(false)
      load()
    } catch {
      toast.error('Save failed.')
    }
  }

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE', headers: authHeaders })
      if (!res.ok) throw new Error()
      toast.success('Product deleted.')
      load()
    } catch {
      toast.error('Delete failed.')
    }
  }

  const move = async (index, dir) => {
    const target = index + dir
    if (target < 0 || target >= products.length) return
    const next = [...products]
    ;[next[index], next[target]] = [next[target], next[index]]
    setProducts(next)
    try {
      await fetch('/api/products/reorder', { method: 'POST', headers: authHeaders, body: JSON.stringify({ orderedIds: next.map((p) => p.id) }) })
    } catch {
      toast.error('Reorder failed.')
      load()
    }
  }

  const logout = () => { localStorage.removeItem(TOKEN_KEY); setToken(null) }

  if (!ready) return <div className="min-h-screen bg-background" />
  if (!token) return <LoginScreen onLogin={setToken} />

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rotate-45 border border-foreground" />
            <span className="font-mono text-sm uppercase tracking-[0.25em]">VectorCraft</span>
            <span className="ml-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground">View site</Link>
            <Button variant="ghost" size="sm" onClick={logout}><LogOut className="mr-2 h-4 w-4" />Logout</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex items-center justify-between border-b border-border pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-swiss">Product catalog</h1>
            <p className="mt-2 text-sm text-muted-foreground">{products.length} utilities \u2014 create, edit, reorder or delete.</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />New product</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editing ? 'Edit product' : 'New product'}</DialogTitle>
              </DialogHeader>
              <ProductForm
                key={editing ? editing.id : 'new'}
                initial={editing ? toForm(editing) : emptyForm}
                onSubmit={handleSubmit}
                onClose={() => setDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="mt-8 space-y-px">
            {[...Array(4)].map((_, i) => <div key={i} className="h-20 animate-pulse bg-card" />)}
          </div>
        ) : (
          <div className="mt-8 border border-border">
            {products.map((p, i) => (
              <div key={p.id} className="flex items-center gap-4 border-b border-border p-4 last:border-b-0">
                <div className="flex flex-col">
                  <button onClick={() => move(i, -1)} disabled={i === 0} className="text-muted-foreground transition-colors hover:text-foreground disabled:opacity-20"><ArrowUp className="h-4 w-4" /></button>
                  <button onClick={() => move(i, 1)} disabled={i === products.length - 1} className="text-muted-foreground transition-colors hover:text-foreground disabled:opacity-20"><ArrowDown className="h-4 w-4" /></button>
                </div>
                <div className="h-14 w-20 shrink-0 overflow-hidden border border-border bg-muted">
                  {p.thumbnail && <img src={p.thumbnail} alt="" className="h-full w-full object-cover opacity-80" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="truncate font-medium">{p.name}</h3>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      ${p.price} {p.pricingType === 'subscription' ? '/mo' : 'once'}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">{p.shortDescription}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Link href={`/product/${p.id}`} target="_blank" className="p-2 text-muted-foreground transition-colors hover:text-foreground"><ExternalLink className="h-4 w-4" /></Link>
                  <button onClick={() => openEdit(p)} className="p-2 text-muted-foreground transition-colors hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="p-2 text-muted-foreground transition-colors hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete {p.name}?</AlertDialogTitle>
                        <AlertDialogDescription>This permanently removes the product and its page. This cannot be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(p.id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <div className="p-12 text-center text-muted-foreground">No products yet. Create your first utility.</div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
