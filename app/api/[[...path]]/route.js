import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'

// MongoDB connection (singleton, race-safe)
let clientPromise

async function connectToMongo() {
  if (!clientPromise) {
    clientPromise = MongoClient.connect(process.env.MONGO_URL)
  }
  const client = await clientPromise
  return client.db(process.env.DB_NAME)
}

function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-token')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

const IMG = {
  hero: 'https://images.unsplash.com/photo-1761998066489-4f32b9a4dff8?fm=jpg&q=85&w=3000',
  a: 'https://images.unsplash.com/photo-1768522488352-062cc28ce059?fm=jpg&q=85&w=3000',
  b: 'https://images.pexels.com/photos/29703885/pexels-photo-29703885.jpeg?auto=compress&cs=tinysrgb&w=3000',
  c: 'https://images.pexels.com/photos/30766684/pexels-photo-30766684.png?auto=compress&cs=tinysrgb&w=3000',
  d: 'https://images.pexels.com/photos/34201577/pexels-photo-34201577.png?auto=compress&cs=tinysrgb&w=3000',
}

function seedProducts() {
  const now = new Date()
  return [
    {
      id: uuidv4(),
      name: 'PixelForge',
      shortDescription: 'Batch image optimizer that crushes file size without visible quality loss.',
      longOverview: 'PixelForge is a precision image optimization engine built for people who ship. Drop in hundreds of PNG, JPG, or WebP files and PixelForge applies perceptual compression, strips redundant chunks, and re-encodes in parallel across every core on your machine. No cloud upload, no watermarks, no telemetry — everything runs locally at native speed.',
      pricingType: 'one-time',
      price: 29,
      currency: 'USD',
      thumbnail: IMG.a,
      checkoutLink: 'https://buy.stripe.com/test_pixelforge',
      features: [
        'Lossy & lossless modes with a live quality slider',
        'Parallel multi-core batch processing',
        'PNG, JPG, WebP and AVIF support',
        'Fully offline — files never leave your device',
        'Drag-and-drop folders with recursive scanning'
      ],
      specs: [
        { label: 'Platform', value: 'macOS, Windows, Linux' },
        { label: 'Formats', value: 'PNG / JPG / WebP / AVIF' },
        { label: 'License', value: 'Single seat, lifetime updates' },
        { label: 'Footprint', value: '18 MB installer' }
      ],
      tags: ['Images', 'Optimization'],
      screenshots: [IMG.a, IMG.c],
      order: 0,
      createdAt: now
    },
    {
      id: uuidv4(),
      name: 'FormatFlux',
      shortDescription: 'Universal file converter for documents, audio, images and video.',
      longOverview: 'FormatFlux collapses a dozen conversion tools into one calm interface. Convert between 200+ formats with a single drag, preview results before committing, and build reusable conversion recipes for the workflows you repeat every day. Subscription includes continuous format updates as new codecs appear.',
      pricingType: 'subscription',
      price: 6,
      currency: 'USD',
      thumbnail: IMG.b,
      checkoutLink: 'https://buy.stripe.com/test_formatflux',
      features: [
        '200+ document, image, audio and video formats',
        'Reusable one-click conversion recipes',
        'Queue with pause, resume and priority',
        'Metadata preservation controls',
        'Continuous codec updates included'
      ],
      specs: [
        { label: 'Platform', value: 'macOS, Windows' },
        { label: 'Formats', value: '200+ supported' },
        { label: 'License', value: 'Monthly subscription' },
        { label: 'Updates', value: 'Rolling, included' }
      ],
      tags: ['Conversion', 'Files'],
      screenshots: [IMG.b, IMG.d],
      order: 1,
      createdAt: now
    },
    {
      id: uuidv4(),
      name: 'VaultKey',
      shortDescription: 'An offline password vault with zero-knowledge, local-only encryption.',
      longOverview: 'VaultKey keeps your credentials in a single encrypted file that stays on your disk. It uses XChaCha20-Poly1305 with an Argon2id-derived key, so brute forcing is economically hopeless. No accounts, no sync servers, no subscription creep — just a fast, keyboard-driven vault you actually own.',
      pricingType: 'one-time',
      price: 19,
      currency: 'USD',
      thumbnail: IMG.c,
      checkoutLink: 'https://buy.stripe.com/test_vaultkey',
      features: [
        'XChaCha20-Poly1305 + Argon2id encryption',
        'Single portable encrypted vault file',
        'Instant fuzzy search and autotype',
        'Zero network access by design',
        'Optional hardware key unlock'
      ],
      specs: [
        { label: 'Platform', value: 'macOS, Windows, Linux' },
        { label: 'Crypto', value: 'XChaCha20-Poly1305' },
        { label: 'License', value: 'Single seat, lifetime' },
        { label: 'Sync', value: 'None — fully local' }
      ],
      tags: ['Security', 'Privacy'],
      screenshots: [IMG.c, IMG.a],
      order: 2,
      createdAt: now
    },
    {
      id: uuidv4(),
      name: 'MetaScrub',
      shortDescription: 'Strip EXIF, GPS and hidden metadata from files before you share them.',
      longOverview: 'MetaScrub inspects every file you drop in and surfaces the hidden metadata most tools ignore — GPS coordinates, device serials, author trails and editing history. Review exactly what will be removed, then scrub in bulk while keeping pixel-perfect originals untouched.',
      pricingType: 'one-time',
      price: 15,
      currency: 'USD',
      thumbnail: IMG.d,
      checkoutLink: 'https://buy.stripe.com/test_metascrub',
      features: [
        'Deep EXIF, IPTC and XMP inspection',
        'One-click GPS and device-ID removal',
        'Preview diff before scrubbing',
        'Preserves original image quality',
        'Batch folders in seconds'
      ],
      specs: [
        { label: 'Platform', value: 'macOS, Windows' },
        { label: 'Formats', value: 'JPG / PNG / PDF / DOCX' },
        { label: 'License', value: 'Single seat, lifetime' },
        { label: 'Footprint', value: '12 MB installer' }
      ],
      tags: ['Privacy', 'Files'],
      screenshots: [IMG.d, IMG.b],
      order: 3,
      createdAt: now
    }
  ]
}

async function ensureSeeded(db) {
  const meta = await db.collection('meta').findOne({ key: 'seeded' })
  if (!meta) {
    await db.collection('products').insertMany(seedProducts())
    await db.collection('meta').insertOne({ key: 'seeded', at: new Date() })
  }
}

function isAuthed(request) {
  const token = request.headers.get('x-admin-token')
  return token && token === process.env.ADMIN_PASSWORD
}

function clean(doc) {
  if (!doc) return doc
  const { _id, ...rest } = doc
  return rest
}

async function handleRoute(request, { params }) {
  const { path = [] } = await params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()

    // Health
    if (route === '/' && method === 'GET') {
      return handleCORS(NextResponse.json({ message: 'VectorCraft API' }))
    }

    // Admin login - POST /admin/login
    if (route === '/admin/login' && method === 'POST') {
      const body = await request.json()
      if (body.password && body.password === process.env.ADMIN_PASSWORD) {
        return handleCORS(NextResponse.json({ success: true, token: process.env.ADMIN_PASSWORD }))
      }
      return handleCORS(NextResponse.json({ success: false, error: 'Invalid password' }, { status: 401 }))
    }

    // List products - GET /products
    if (route === '/products' && method === 'GET') {
      await ensureSeeded(db)
      const products = await db.collection('products').find({}).sort({ order: 1 }).toArray()
      return handleCORS(NextResponse.json(products.map(clean)))
    }

    // Create product - POST /products (auth)
    if (route === '/products' && method === 'POST') {
      if (!isAuthed(request)) {
        return handleCORS(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
      }
      const body = await request.json()
      const count = await db.collection('products').countDocuments({})
      const product = {
        id: uuidv4(),
        name: body.name || 'Untitled',
        shortDescription: body.shortDescription || '',
        longOverview: body.longOverview || '',
        pricingType: body.pricingType === 'subscription' ? 'subscription' : 'one-time',
        price: Number(body.price) || 0,
        currency: body.currency || 'USD',
        thumbnail: body.thumbnail || '',
        checkoutLink: body.checkoutLink || '',
        features: Array.isArray(body.features) ? body.features : [],
        specs: Array.isArray(body.specs) ? body.specs : [],
        screenshots: Array.isArray(body.screenshots) ? body.screenshots : [],
        tags: Array.isArray(body.tags) ? body.tags : [],
        order: typeof body.order === 'number' ? body.order : count,
        createdAt: new Date()
      }
      await db.collection('products').insertOne(product)
      return handleCORS(NextResponse.json(clean(product)))
    }

    // Reorder - POST /products/reorder (auth)
    if (route === '/products/reorder' && method === 'POST') {
      if (!isAuthed(request)) {
        return handleCORS(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
      }
      const body = await request.json()
      const ids = Array.isArray(body.orderedIds) ? body.orderedIds : []
      await Promise.all(ids.map((id, idx) =>
        db.collection('products').updateOne({ id }, { $set: { order: idx } })
      ))
      return handleCORS(NextResponse.json({ success: true }))
    }

    // Single product - /products/:id
    if (path[0] === 'products' && path[1] && path.length === 2) {
      const id = path[1]
      if (method === 'GET') {
        const product = await db.collection('products').findOne({ id })
        if (!product) return handleCORS(NextResponse.json({ error: 'Not found' }, { status: 404 }))
        return handleCORS(NextResponse.json(clean(product)))
      }
      if (method === 'PUT') {
        if (!isAuthed(request)) {
          return handleCORS(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
        }
        const body = await request.json()
        const update = {}
        const fields = ['name', 'shortDescription', 'longOverview', 'pricingType', 'price', 'currency', 'thumbnail', 'checkoutLink', 'features', 'specs', 'screenshots', 'tags', 'order']
        for (const f of fields) {
          if (body[f] !== undefined) {
            update[f] = f === 'price' ? Number(body[f]) : body[f]
          }
        }
        await db.collection('products').updateOne({ id }, { $set: update })
        const updated = await db.collection('products').findOne({ id })
        return handleCORS(NextResponse.json(clean(updated)))
      }
      if (method === 'DELETE') {
        if (!isAuthed(request)) {
          return handleCORS(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
        }
        await db.collection('products').deleteOne({ id })
        return handleCORS(NextResponse.json({ success: true }))
      }
    }

    // Upload image - POST /upload (auth). Body: { data: base64, contentType }
    if (route === '/upload' && method === 'POST') {
      if (!isAuthed(request)) {
        return handleCORS(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
      }
      const body = await request.json()
      if (!body.data) {
        return handleCORS(NextResponse.json({ error: 'No image data' }, { status: 400 }))
      }
      const uid = uuidv4()
      await db.collection('uploads').insertOne({
        id: uid,
        data: body.data,
        contentType: body.contentType || 'image/webp',
        createdAt: new Date()
      })
      return handleCORS(NextResponse.json({ url: `/api/uploads/${uid}` }))
    }

    // Serve uploaded image - GET /uploads/:id
    if (path[0] === 'uploads' && path[1] && method === 'GET') {
      const doc = await db.collection('uploads').findOne({ id: path[1] })
      if (!doc) {
        return handleCORS(NextResponse.json({ error: 'Not found' }, { status: 404 }))
      }
      const buffer = Buffer.from(doc.data, 'base64')
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': doc.contentType || 'image/webp',
          'Cache-Control': 'public, max-age=31536000, immutable'
        }
      })
    }


    return handleCORS(NextResponse.json({ error: `Route ${route} not found` }, { status: 404 }))
  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json({ error: 'Internal server error' }, { status: 500 }))
  }
}

export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute
