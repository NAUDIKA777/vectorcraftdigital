'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, ExternalLink } from 'lucide-react'

export default function ProductPage() {
  const params = useParams()
  const id = params?.id
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    fetch(`/api/products/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setProduct(d))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background font-mono text-sm text-muted-foreground">Loading…</div>
  }
  if (notFound || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <p className="text-muted-foreground">Product not found.</p>
        <Link href="/" className="font-mono text-sm underline">Back to home</Link>
      </div>
    )
  }

  const isSub = product.pricingType === 'subscription'

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> <span className="font-mono text-xs uppercase tracking-widest">All utilities</span>
          </Link>
          <span className="font-mono text-xs uppercase tracking-[0.25em]">VectorCraft</span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 pb-24 pt-28">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {isSub ? 'Subscription' : 'One-time purchase'}
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-swiss sm:text-6xl">{product.name}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{product.shortDescription}</p>
          {product.tags?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((t) => (
                <Link
                  key={t}
                  href={`/?tag=${encodeURIComponent(t)}`}
                  className="border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                >
                  {t}
                </Link>
              ))}
            </div>
          )}
        </motion.div>

        {/* Hero image */}
        <div className="mt-12 overflow-hidden border border-border bg-black/30">
          <img src={product.thumbnail} alt={product.name} className="mx-auto aspect-[21/9] w-full max-w-2xl object-contain p-6" />
        </div>

        <div className="mt-16 grid grid-cols-1 gap-16 lg:grid-cols-3">
          {/* Overview + features */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Overview</h2>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-foreground/90">{product.longOverview}</p>

            {product.features?.length > 0 && (
              <div className="mt-12">
                <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Features</h2>
                <ul className="mt-5 space-y-3">
                  {product.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-3 border-b border-border pb-3 text-sm text-foreground/90">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground/60" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.screenshots?.length > 0 && (
              <div className="mt-12">
                <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Screenshots</h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {product.screenshots.map((s, i) => (
                    <div key={i} className="overflow-hidden border border-border">
                      <img src={s} alt={`${product.name} screenshot ${i + 1}`} className="aspect-video w-full object-cover opacity-80" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Specs sidebar */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Specifications</h2>
            <dl className="mt-5 border-t border-border">
              {(product.specs || []).map((s, i) => (
                <div key={i} className="flex items-center justify-between border-b border-border py-3">
                  <dt className="text-xs text-muted-foreground">{s.label}</dt>
                  <dd className="text-right text-sm text-foreground/90">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Launch section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
          className="mt-24 border border-border bg-card"
        >
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="border-b border-border p-10 md:border-b-0 md:border-r">
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{isSub ? 'Monthly subscription' : 'One-time license'}</span>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-5xl font-semibold tracking-swiss">${product.price}</span>
                <span className="pb-1.5 font-mono text-sm text-muted-foreground">{isSub ? '/ month' : 'once'}</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {isSub
                  ? 'Sign-up, accounts and billing are handled inside the app. Cancel anytime.'
                  : 'Sign-up and one-time purchase are handled inside the app. Yours forever once bought.'}
              </p>
            </div>
            <div className="flex flex-col justify-center p-10">
              <a
                href={product.checkoutLink || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 bg-primary px-6 py-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <ExternalLink className="h-4 w-4" />
                Launch {product.name}
              </a>
              <p className="mt-4 text-center font-mono text-[11px] text-muted-foreground">Opens the app in a new tab — an independent VectorCraft utility</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
