'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight, ArrowRight } from 'lucide-react'

const HERO_IMG = 'https://images.unsplash.com/photo-1761998066489-4f32b9a4dff8?fm=jpg&q=85&w=3000'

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

function ProductCard({ product, index }) {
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
                {product.pricingType === 'subscription' ? 'SUB' : 'BUY'}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
              {product.shortDescription}
            </p>
            <div className="mt-6 flex items-center justify-between">
              <PriceBadge product={product} />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80 transition-colors group-hover:text-foreground">
                Learn more
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="fixed top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="h-3 w-3 rotate-45 border border-foreground" />
            <span className="font-mono text-sm font-medium uppercase tracking-[0.25em]">VectorCraft</span>
          </Link>
          <nav className="flex items-center gap-8 text-sm text-muted-foreground">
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

      {/* Products */}
      <section id="products" className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex items-end justify-between border-b border-border pb-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-swiss">The Utilities</h2>
            <p className="mt-2 text-sm text-muted-foreground">Easy-to-use tools from VectorCraft Digital. One job each. Done right.</p>
          </div>
          <span className="hidden font-mono text-xs uppercase tracking-widest text-muted-foreground sm:block">Catalog / 2025</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3 mt-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="aspect-[16/10] animate-pulse bg-card" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-16 text-center text-muted-foreground">No products yet.</div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rotate-45 border border-foreground" />
            <span className="font-mono text-xs uppercase tracking-[0.25em]">VectorCraftDigital.com</span>
          </div>
          <p className="font-mono text-xs text-muted-foreground">Easy-to-use utilities. Complicated, simplified. © 2025</p>
        </div>
      </footer>
    </div>
  )
}
