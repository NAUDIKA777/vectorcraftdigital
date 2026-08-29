'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, ArrowRight, Search, X, ExternalLink, ChevronDown } from 'lucide-react'
import { Input } from '@/components/ui/input'

const HERO_IMG = 'https://images.unsplash.com/photo-1761998066489-4f32b9a4dff8?fm=jpg&q=85&w=3000'
const LOGO = 'https://customer-assets-7cd3h4nn.emergentagent.net/job_craft-toolkit-1/artifacts/lreszq0d_ChatGPT%20Image%20Aug%2029%2C%202026%2C%2011_17_41%20AM.png%20vectro%20craft%201.png%201.5.png'

const TEAM = [
  {
    role: 'Systems Architect',
    name: 'Liam Chen',
    quote: 'If software requires a 20-minute onboarding tutorial, it\u2019s poorly engineered.',
    portrait: 'https://images.unsplash.com/photo-1701728667207-54b43dbdab97?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
    bio: 'Liam maps the invisible scaffolding that keeps every VectorCraft tool fast and predictable. He obsesses over startup time, memory footprint, and shipping binaries small enough to feel instant.',
    focus: ['System design', 'Performance', 'Local-first architecture'],
    favouriteTool: 'Print Fade Studio',
  },
  {
    role: 'Lead Interaction Designer',
    name: 'David Wang',
    quote: 'Tactile response, clean typography, and zero UI clutter. Get in, get it done, get out.',
    portrait: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
    bio: 'David turns dense functionality into interfaces you never have to think about. Every control, spacing decision and motion curve passes through his ruthless clutter filter before it ships.',
    focus: ['Interaction design', 'Typography', 'Motion'],
    favouriteTool: 'Wisdom and Word',
  },
  {
    role: 'Core Logic Engineer',
    name: 'Clara Connolly',
    quote: 'Make the math invisible so the tool feels weightless.',
    portrait: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
    bio: 'Clara lives in the algorithms most people never see. She makes heavy computation disappear behind a calm, weightless experience \u2014 no spinners, no waiting, just an instant result.',
    focus: ['Algorithms', 'Image processing', 'Optimization'],
    favouriteTool: 'Print Fade Studio',
  },
  {
    role: 'Product Reliability & QA',
    name: 'Marek D\u0105browski',
    quote: 'If it can break under real-world pressure, it doesn\u2019t leave the workshop.',
    portrait: 'https://images.unsplash.com/photo-1574526783053-c3afac70d448?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
    bio: 'Marek breaks things on purpose. He runs every build through brutal real-world stress tests so that by the time a tool reaches you, there are simply no surprises left to find.',
    focus: ['QA automation', 'Edge cases', 'Release engineering'],
    favouriteTool: 'Wisdom and Word',
  },
]

function TeamCard({ member, index, products }) {
  const [open, setOpen] = useState(false)
  const fav = products.find((p) => p.name === member.favouriteTool)
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group flex flex-col self-start border border-border bg-card"
    >
      <div className="aspect-[4/5] overflow-hidden">
        <img
          src={member.portrait}
          alt={member.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col border-t border-border p-6">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{member.role}</span>
        <h3 className="mt-2 text-lg font-semibold tracking-swiss">{member.name}</h3>
        <p className="mt-4 border-l border-border pl-4 text-sm italic leading-relaxed text-foreground/80">
          “{member.quote}”
        </p>

        <button
          onClick={() => setOpen((v) => !v)}
          className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
        >
          {open ? 'Hide bio' : 'Read bio'}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="space-y-5 pt-5">
                <p className="text-sm leading-relaxed text-muted-foreground">{member.bio}</p>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Focus areas</span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {member.focus.map((f) => (
                      <span key={f} className="border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-foreground/80">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Favourite in-house tool</span>
                  {fav ? (
                    <Link href={`/product/${fav.id}`} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground">
                      {member.favouriteTool}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <p className="mt-2 text-sm font-medium text-foreground">{member.favouriteTool}</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function PriceBadge({ product }) {
  const isSub = product.pricingType === 'subscription'
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-foreground/90">
      <span className="h-1.5 w-1.5 rounded-full bg-foreground/40" />
      ${product.price}
      <span className="text-muted-foreground">{isSub ? '/ mo' : 'one-time'}</span>
    </span>
  )
}

function ProductCard({ product, index, onTagClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
    >
      <Link href={`/product/${product.id}`} className="group block">
        <div className="relative overflow-hidden border border-border bg-card">
          <div className="aspect-[16/10] overflow-hidden">
            <img
              src={product.thumbnail}
              alt={product.name}
              className="h-full w-full object-cover opacity-70 grayscale transition-all duration-700 group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-[1.03]"
            />
          </div>
          <div className="border-t border-border p-6">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold tracking-swiss">{product.name}</h3>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {product.pricingType === 'subscription' ? 'SUB' : 'ONE-TIME'}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
              {product.shortDescription}
            </p>
            {product.tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {product.tags.slice(0, 3).map((t) => (
                  <span
                    key={t}
                    role="button"
                    tabIndex={0}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onTagClick?.(t) }}
                    className="cursor-pointer border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-6 flex items-center justify-between">
              <PriceBadge product={product} />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80 transition-colors group-hover:text-foreground">
                Learn more
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.preventDefault(); e.stopPropagation()
                if (product.checkoutLink) window.open(product.checkoutLink, '_blank', 'noopener')
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 border border-border py-2.5 text-xs font-medium text-foreground/90 transition-colors hover:bg-accent hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Launch Tool
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [pricing, setPricing] = useState('all') // all | one-time | subscription
  const [activeTag, setActiveTag] = useState(null)

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  // Support deep-linking to a tag filter via /?tag=Voice
  useEffect(() => {
    if (typeof window === 'undefined') return
    const t = new URLSearchParams(window.location.search).get('tag')
    if (t) {
      setActiveTag(t)
      setTimeout(() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }), 400)
    }
  }, [])

  const allTags = useMemo(() => {
    const set = new Set()
    products.forEach((p) => (p.tags || []).forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (pricing !== 'all' && p.pricingType !== pricing) return false
      if (activeTag && !(p.tags || []).includes(activeTag)) return false
      if (q) {
        const hay = `${p.name} ${p.shortDescription} ${(p.tags || []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [products, query, pricing, activeTag])

  const clearFilters = () => { setQuery(''); setPricing('all'); setActiveTag(null) }
  const hasFilters = query || pricing !== 'all' || activeTag

  const handleCardTag = (t) => {
    setActiveTag((cur) => (cur === t ? null : t))
    if (typeof document !== 'undefined') {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="fixed top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img src={LOGO} alt="VectorCraft Digital" className="h-9 w-9 rounded-sm object-cover" />
            <span className="font-mono text-sm font-medium uppercase tracking-[0.25em]">VectorCraft</span>
          </Link>
          <nav className="flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#team" className="hidden transition-colors hover:text-foreground sm:inline">Team</a>
            <a href="#products" className="transition-colors hover:text-foreground">Products</a>
            <Link href="/admin" className="font-mono text-xs uppercase tracking-widest transition-colors hover:text-foreground">Admin</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>
        <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-40">
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
            className="font-mono text-xs uppercase tracking-[0.35em] text-muted-foreground"
          >
            VectorCraftDigital.com — The Utility Company
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-swiss sm:text-7xl"
          >
            Complicated,<br />simplified.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            VectorCraft Digital is the umbrella home for a growing family of easy-to-use
            utilities. Each one takes something complicated and makes it effortless — no
            bloat, no accounts, no noise. Just pure utility.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 flex items-center gap-5"
          >
            <a href="#products" className="inline-flex items-center gap-2 bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90">
              Browse utilities <ArrowRight className="h-4 w-4" />
            </a>
            <span className="font-mono text-xs text-muted-foreground">{products.length} tools available</span>
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="flex flex-col gap-6 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-swiss">The Team Behind The Tools</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Built out of an unpretentious, converted engineering studio in Southern California.
                No corporate bloat—just a small, diverse crew dedicated to clean, single-purpose software.
              </p>
            </div>
            <span className="hidden shrink-0 font-mono text-xs uppercase tracking-widest text-muted-foreground lg:block">Studio / SoCal</span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, i) => (
              <TeamCard key={member.name} member={member} index={i} products={products} />
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex items-end justify-between border-b border-border pb-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-swiss">The Utilities</h2>
            <p className="mt-2 text-sm text-muted-foreground">Easy-to-use tools from VectorCraft Digital. One job each. Done right.</p>
          </div>
          <span className="hidden font-mono text-xs uppercase tracking-widest text-muted-foreground sm:block">Catalog / 2025</span>
        </div>

        {/* Search + Filters */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search utilities…"
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-1 border border-border p-1">
            {[
              { k: 'all', label: 'All' },
              { k: 'one-time', label: 'One-Time' },
              { k: 'subscription', label: 'Subscription' },
            ].map((opt) => (
              <button
                key={opt.k}
                onClick={() => setPricing(opt.k)}
                className={`px-4 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors ${
                  pricing === opt.k ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tag chips */}
        {allTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Browse by type</span>
            {allTags.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTag(activeTag === t ? null : t)}
                className={`border px-3 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors ${
                  activeTag === t ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {t}
              </button>
            ))}
            {hasFilters && (
              <button onClick={clearFilters} className="inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground">
                <X className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3 mt-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="aspect-[16/10] animate-pulse bg-card" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-16 border border-dashed border-border py-16 text-center text-muted-foreground">
            No utilities match your filters.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onTagClick={handleCardTag} />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <img src={LOGO} alt="" className="h-8 w-8 rounded-sm object-cover" />
            <span className="font-mono text-xs uppercase tracking-[0.25em]">VectorCraftDigital.com</span>
          </div>
          <p className="font-mono text-xs text-muted-foreground">Easy-to-use utilities. Complicated, simplified. © 2025</p>
        </div>
      </footer>
    </div>
  )
}
