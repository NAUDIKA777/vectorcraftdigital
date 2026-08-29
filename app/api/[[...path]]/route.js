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
  abstract: 'https://images.pexels.com/photos/34201577/pexels-photo-34201577.png?auto=compress&cs=tinysrgb&w=3000',
  spiral: 'https://images.pexels.com/photos/30766684/pexels-photo-30766684.png?auto=compress&cs=tinysrgb&w=3000',
  wisdom: 'https://customer-assets-7cd3h4nn.emergentagent.net/job_craft-toolkit-1/artifacts/0zmzr0s7_LOGO%20WWI.png%20512%20X512.png',
  printFade: 'https://customer-assets-7cd3h4nn.emergentagent.net/job_craft-toolkit-1/artifacts/6msgbc56_ChatGPT%20Image%20Aug%2028%2C%202026%2C%2009_09_28%20PM.png%20P.F.S..png',
}

function seedProducts() {
  const now = new Date()
  return [
    {
      id: uuidv4(),
      name: 'Wisdom and Word',
      shortDescription: 'A daily ritual of curated wisdom \u2014 timeless quotes and reflections, on the page or read aloud.',
      longOverview: 'Wisdom and Word delivers one carefully chosen piece of wisdom every day \u2014 a quote, a proverb, or a short reflection drawn from thinkers across centuries. Read it on the page or let a calm, natural voice read it aloud during your morning routine. Save the lines that move you, build a personal library of favourites, and carry a little daily inspiration wherever you go. No feeds, no noise \u2014 just one good thought a day.',
      pricingType: 'subscription',
      price: 4.99,
      currency: 'USD',
      thumbnail: IMG.wisdom,
      checkoutLink: 'https://wisdomandword.app',
      features: [
        'One curated piece of wisdom, every single day',
        'Natural read-aloud voice narration',
        'Save and revisit your favourite lines',
        'Fully offline library once downloaded',
        'Home-screen widget for a daily glance'
      ],
      specs: [
        { label: 'Platform', value: 'iOS, Android, Web' },
        { label: 'Delivery', value: 'Daily' },
        { label: 'Audio', value: 'Multiple read-aloud voices' },
        { label: 'License', value: 'Monthly subscription' }
      ],
      tags: ['Voice', 'Audio Utility', 'Daily Inspiration'],
      screenshots: [IMG.wisdom],
      order: 0,
      createdAt: now
    },
    {
      id: uuidv4(),
      name: 'Print Fade Studio',
      shortDescription: 'Seamless DTF gradient tools for pixel-perfect prints \u2014 no box lines, exact dimensions, 300 DPI.',
      longOverview: 'Print Fade Studio is a specialized graphic utility built for DTF (direct-to-film) and apparel printing. It creates seamless gradient bleeds that dissolve into the fabric and eliminate the dreaded \u201cbox print\u201d edge. Lock exact pixel dimensions (like 1920\u00d71080), transform and scale with a live preview, and export crisp, press-ready files at a true 300 DPI. One focused tool that turns tricky gradient prints into a repeatable, pixel-perfect workflow.',
      pricingType: 'one-time',
      price: 9.95,
      currency: 'USD',
      thumbnail: IMG.printFade,
      checkoutLink: 'https://printfadestudio.app',
      features: [
        'Seamless gradient bleed \u2014 no visible box edge',
        'Exact pixel-dimension locking (e.g. 1920\u00d71080)',
        'True 300 DPI, press-ready export',
        'Live transform, scale and crop preview',
        'Purpose-built for DTF & apparel graphics'
      ],
      specs: [
        { label: 'Platform', value: 'Windows, macOS' },
        { label: 'Output', value: '300 DPI PNG / TIFF' },
        { label: 'Focus', value: 'DTF seamless gradients' },
        { label: 'License', value: 'Single seat, lifetime' }
      ],
      tags: ['Creator', 'Print Utility', 'Graphic Tools'],
      screenshots: [IMG.printFade],
      order: 1,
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
