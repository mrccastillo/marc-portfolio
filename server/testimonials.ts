import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import { MongoClient } from 'mongodb'
import { maxVideoBytes, maxVideoMegabytes, videoFormats } from '../src/testimonialRules.ts'

const maxRequestBytes = 16 * 1024
const submissionIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

type CloudinaryVideo = { cloudName: string, publicId: string, sha256: string }
type CloudinaryCredentials = { name: string, key: string, secret: string }
type CloudinaryAsset = {
  public_id?: string
  type?: string
  resource_type?: string
  format?: string
  bytes?: number
  width?: number
  height?: number
  context?: { custom?: { sha256?: string } }
}

type Testimonial = {
  _id: string
  name: string
  affiliation: string | null
  kind: 'text' | 'video'
  body: string | null
  video: CloudinaryVideo | { bucket: string, path: string, sha256: string } | null
  status: 'uploading' | 'pending_review'
  consentAt: Date
}

class RequestError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function json(body: object, status = 200, headers?: Record<string, string>) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...headers },
  })
}

async function readSubmission(request: Request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
    throw new RequestError(415, 'Send the testimonial using the submission form.')
  }
  const tooLarge = () => new RequestError(413, 'The testimonial is too large.')
  if (Number(request.headers.get('Content-Length')) > maxRequestBytes) throw tooLarge()
  if (!request.body) throw new RequestError(400, 'The form could not be read. Please try again.')

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxRequestBytes) throw tooLarge()
      chunks.push(value)
    }
    const data: unknown = JSON.parse(Buffer.concat(chunks, size).toString('utf8'))
    if (data && typeof data === 'object' && !Array.isArray(data)) return data as Record<string, unknown>
  } catch (error) {
    if (error instanceof RequestError) throw error
  } finally {
    reader.releaseLock()
  }
  throw new RequestError(400, 'The form could not be read. Please try again.')
}

function readString(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function cloudinaryBase(cloud: CloudinaryCredentials) {
  return `https://api.cloudinary.com/v1_1/${cloud.name}`
}

function signVideoUpload(cloud: CloudinaryCredentials, video: CloudinaryVideo) {
  const signed = {
    allowed_formats: videoFormats.join(','),
    context: `sha256=${video.sha256}`,
    overwrite: 'false',
    public_id: video.publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
    type: 'authenticated',
  }
  const payload = Object.entries(signed).map(([key, value]) => `${key}=${value}`).sort().join('&')
  return {
    url: `${cloudinaryBase(cloud)}/video/upload`,
    fields: {
      ...signed,
      api_key: cloud.key,
      signature: createHash('sha256').update(payload + cloud.secret).digest('hex'),
    },
  }
}

async function verifyVideo(cloud: CloudinaryCredentials, video: CloudinaryVideo) {
  const credentials = Buffer.from(`${cloud.key}:${cloud.secret}`).toString('base64')
  let asset: CloudinaryAsset | null = null
  try {
    const result = await fetch(`${cloudinaryBase(cloud)}/resources/video/authenticated/${encodeURIComponent(video.publicId)}?context=true`, {
      headers: { Authorization: `Basic ${credentials}` }, redirect: 'error', signal: AbortSignal.timeout(10_000),
    })
    if (result.ok) asset = await result.json() as CloudinaryAsset
  } catch {
    // An interrupted lookup can be retried with the same submission ID.
  }
  if (asset?.public_id !== video.publicId || asset.type !== 'authenticated' || asset.resource_type !== 'video'
    || asset.context?.custom?.sha256 !== video.sha256) {
    throw new RequestError(502, 'The upload could not be confirmed. Please try again.')
  }
  if (!asset.format || !videoFormats.includes(asset.format) || !asset.width || !asset.height || !asset.bytes) {
    throw new RequestError(422, 'This file could not be read as a video. Try exporting it as MP4.')
  }
  if (asset.bytes > maxVideoBytes) throw new RequestError(413, `Choose a video up to ${maxVideoMegabytes} MB.`)
}

export function createTestimonialApi(env: NodeJS.ProcessEnv) {
  const mongoUri = env.MONGODB_URI?.trim()
  const databaseName = env.MONGODB_DATABASE?.trim() || 'portfolio'
  const name = env.CLOUDINARY_CLOUD_NAME?.trim()
  const key = env.CLOUDINARY_API_KEY?.trim()
  const secret = env.CLOUDINARY_API_SECRET?.trim()
  const cloud = name && /^[a-zA-Z0-9_-]+$/.test(name) && key && secret ? { name, key, secret } : null
  let mongo: MongoClient | undefined

  async function submit(request: Request, connection: string) {
    const data = await readSubmission(request)
    const id = readString(data.id)
    if (!submissionIdPattern.test(id)) throw new RequestError(400, 'Refresh the page and try again.')

    mongo ??= new MongoClient(connection, { serverSelectionTimeoutMS: 5000, socketTimeoutMS: 10000 })
    const collection = mongo.db(databaseName).collection<Testimonial>('testimonials')
    if (data.action === 'complete-video') {
      if (!cloud) throw new RequestError(503, 'Video uploads are temporarily unavailable.')
      const submission = await collection.findOne({ _id: id, kind: 'video' })
      if (!submission) throw new RequestError(404, 'The video upload could not be found. Refresh the page and send it again.')
      if (submission.status === 'pending_review') return json({ saved: true }, 201)
      const video = submission.video
      if (!video || !('cloudName' in video) || video.cloudName !== cloud.name) {
        throw new RequestError(409, 'The video upload settings changed. Refresh the page and send it again.')
      }
      await verifyVideo(cloud, video)
      await collection.updateOne({ _id: id, status: 'uploading' }, { $set: { status: 'pending_review' } })
      return json({ saved: true }, 201)
    }

    const { kind } = data
    if (kind !== 'text' && kind !== 'video') throw new RequestError(400, 'Refresh the page and try again.')
    const name = readString(data.name)
    const affiliation = readString(data.affiliation)
    const body = readString(data.body)
    if (!name || name.length > 100) throw new RequestError(422, 'Enter a name up to 100 characters.')
    if (affiliation.length > 120) throw new RequestError(422, 'Keep your role or company to 120 characters.')
    if (data.consent !== 'yes') throw new RequestError(422, 'Confirm that Marc can share your testimonial.')
    if (kind === 'text' && (!body || body.length > 2000)) {
      throw new RequestError(422, 'Enter a written testimonial up to 2,000 characters.')
    }

    let video: CloudinaryVideo | null = null
    if (kind === 'video') {
      if (!cloud) throw new RequestError(503, 'Video uploads are unavailable. You can still send a written testimonial.')
      const sha256 = readString(data.sha256)
      if (body || typeof data.bytes !== 'number' || !Number.isSafeInteger(data.bytes) || data.bytes <= 0 || !/^[a-f0-9]{64}$/.test(sha256)) {
        throw new RequestError(422, 'Choose a video in MP4, MOV, M4V or WebM format.')
      }
      if (data.bytes > maxVideoBytes) throw new RequestError(413, `Choose a video up to ${maxVideoMegabytes} MB.`)
      video = { cloudName: cloud.name, publicId: `portfolio-testimonials/${id}`, sha256 }
    }

    const submission = await collection.findOneAndUpdate({ _id: id }, {
      $setOnInsert: {
        name, affiliation: affiliation || null, kind, body: kind === 'text' ? body : null,
        video, status: video ? 'uploading' : 'pending_review', consentAt: new Date(),
      },
    }, { upsert: true, returnDocument: 'after' })

    if (!submission) throw new Error('MongoDB did not return the saved testimonial')
    if (submission.kind !== kind || (video && submission.video?.sha256 !== video.sha256)) {
      throw new RequestError(409, 'This submission has changed. Refresh the page and try again.')
    }
    if (submission.status === 'pending_review') return json({ saved: true }, 201)

    const storedVideo = submission.video
    if (!cloud || !storedVideo || !('cloudName' in storedVideo) || storedVideo.cloudName !== cloud.name) {
      throw new RequestError(409, 'The video upload settings changed. Refresh the page and send it again.')
    }
    return json({ upload: signVideoUpload(cloud, storedVideo) })
  }

  return {
    async close() {
      const client = mongo
      mongo = undefined
      await client?.close()
    },
    async fetch(request: Request) {
      try {
        if (request.method !== 'GET' && request.method !== 'POST') {
          return json({ error: 'Use the submission form to send your testimonial.' }, 405, { Allow: 'GET, POST' })
        }
        if (!mongoUri) throw new RequestError(503, 'The form is temporarily unavailable. Please try again later.')
        if (request.method === 'GET') return json({ videoAvailable: Boolean(cloud) })
        return await submit(request, mongoUri)
      } catch (error) {
        if (error instanceof RequestError) return json({ error: error.message }, error.status)
        console.error('Failed to save testimonial:', error instanceof Error ? error.name : 'Unknown error')
        return json({ error: 'The testimonial could not be saved. Please try again.' }, 500)
      }
    },
  }
}

export function isTestimonialApiRequest(request: IncomingMessage) {
  return request.url?.split('?', 1)[0] === '/api/testimonials'
}

export async function handleTestimonialRequest(api: ReturnType<typeof createTestimonialApi>, request: IncomingMessage, response: ServerResponse) {
  const result = await api.fetch(new Request('http://localhost/api/testimonials', {
    method: request.method,
    headers: {
      'Content-Type': request.headers['content-type'] || '',
      'Content-Length': request.headers['content-length'] || '',
    },
    body: request.method === 'POST' ? Readable.toWeb(request) : undefined,
    duplex: 'half',
  }))
  if (!request.complete) response.setHeader('Connection', 'close')
  response.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text())
}
