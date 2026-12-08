import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { Collection } from 'mongodb'
import { maxVideoBytes } from '../src/testimonialRules.ts'
import { createTestimonialApi } from './testimonials.ts'

const url = 'https://portfolio.example/api/testimonials'
const connection = { MONGODB_URI: 'mongodb://127.0.0.1:27017', MONGODB_DATABASE: 'test_portfolio' }

test('API capabilities depend on the configured providers', async () => {
  const unavailable = createTestimonialApi({})
  const writtenOnly = createTestimonialApi(connection)
  assert.equal((await unavailable.fetch(new Request(url))).status, 503)
  assert.deepEqual(await (await writtenOnly.fetch(new Request(url))).json(), { videoAvailable: false })
  const response = await writtenOnly.fetch(new Request(url, { method: 'DELETE' }))
  assert.equal(response.status, 405)
  assert.equal(response.headers.get('Allow'), 'GET, POST')
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
})

test('the API saves text and confirms direct video uploads before making them available for review', async ({ mock }) => {
  const api = createTestimonialApi({
    ...connection,
    CLOUDINARY_CLOUD_NAME: 'test-cloud',
    CLOUDINARY_API_KEY: 'test-key',
    CLOUDINARY_API_SECRET: 'test-secret',
  })
  const rows = new Map<string, Record<string, unknown>>()
  const textId = randomUUID()
  const videoId = randomUUID()
  const publicId = `portfolio-testimonials/${videoId}`
  const hash = 'a'.repeat(64)
  const asset = {
    public_id: publicId, type: 'authenticated', resource_type: 'video', format: 'mp4',
    width: 160, height: 90, bytes: 8000, context: { custom: { sha256: hash } },
  }
  let cloudResponse = Response.json({}, { status: 404 })
  let lookups = 0

  mock.method(Collection.prototype, 'findOneAndUpdate', async function (this: Collection, filter: { _id: string }, update: { $setOnInsert: object }, options: object) {
    assert.equal(this.collectionName, 'testimonials')
    assert.equal(this.dbName, 'test_portfolio')
    assert.deepEqual(options, { upsert: true, returnDocument: 'after' })
    if (!rows.has(filter._id)) rows.set(filter._id, { _id: filter._id, ...update.$setOnInsert })
    return rows.get(filter._id)
  })
  mock.method(Collection.prototype, 'findOne', async (filter: { _id: string, kind: string }) => {
    const row = rows.get(filter._id)
    return row?.kind === filter.kind ? row : null
  })
  mock.method(Collection.prototype, 'updateOne', async (filter: { _id: string, status: string }, update: { $set: object }) => {
    assert.equal(rows.get(filter._id)?.status, filter.status)
    Object.assign(rows.get(filter._id)!, update.$set)
  })
  mock.method(globalThis, 'fetch', async (target: string, request: RequestInit) => {
    assert.equal(target, `https://api.cloudinary.com/v1_1/test-cloud/resources/video/authenticated/${encodeURIComponent(publicId)}?context=true`)
    assert.equal(new Headers(request.headers).get('authorization'), `Basic ${Buffer.from('test-key:test-secret').toString('base64')}`)
    lookups++
    return cloudResponse
  })

  function send(data: object) {
    return api.fetch(new Request(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
    }))
  }

  try {
    assert.deepEqual(await (await api.fetch(new Request(url))).json(), { videoAvailable: true })
    const text = { id: textId, name: '  Sample Name  ', kind: 'text', body: 'Sample written testimonial.' }
    assert.equal((await send(text)).status, 422)
    assert.deepEqual(await (await send({ ...text, consent: 'yes' })).json(), { saved: true })
    assert.equal((await send({ ...text, consent: 'yes' })).status, 201)
    assert.equal(rows.size, 1)
    assert.equal(rows.get(textId)?.name, 'Sample Name')
    assert.equal(rows.get(textId)?.body, text.body)

    const video = { id: videoId, kind: 'video', name: 'Another Sample', consent: 'yes', bytes: asset.bytes, sha256: hash }
    const complete = { id: videoId, action: 'complete-video' }
    assert.equal((await send(complete)).status, 404)
    assert.equal((await send({ ...video, bytes: maxVideoBytes + 1 })).status, 413)
    assert.equal(rows.size, 1)

    const prepared = await send(video)
    assert.equal(prepared.status, 200)
    const { upload } = await prepared.json() as { upload: { url: string, fields: Record<string, string> } }
    assert.equal(upload.url, 'https://api.cloudinary.com/v1_1/test-cloud/video/upload')
    const signed = `allowed_formats=mp4,mov,m4v,webm&context=sha256=${hash}&overwrite=false&public_id=${publicId}&timestamp=${upload.fields.timestamp}&type=authenticated`
    assert.deepEqual(upload.fields, {
      allowed_formats: 'mp4,mov,m4v,webm', context: `sha256=${hash}`, overwrite: 'false',
      public_id: publicId, timestamp: upload.fields.timestamp, type: 'authenticated', api_key: 'test-key',
      signature: createHash('sha256').update(`${signed}test-secret`).digest('hex'),
    })
    assert.equal(rows.get(videoId)?.status, 'uploading')
    assert.equal(lookups, 0)
    assert.equal((await send({ ...video, sha256: 'b'.repeat(64) })).status, 409)
    assert.equal((await send(complete)).status, 502)
    cloudResponse = Response.json({ ...asset, context: { custom: { sha256: 'different video' } } })
    assert.equal((await send(complete)).status, 502)
    cloudResponse = Response.json({ ...asset, bytes: maxVideoBytes + 1 })
    assert.equal((await send(complete)).status, 413)
    assert.equal(rows.get(videoId)?.status, 'uploading')
    cloudResponse = Response.json(asset)
    assert.deepEqual(await (await send(complete)).json(), { saved: true })
    assert.deepEqual(await (await send(complete)).json(), { saved: true })
    assert.deepEqual(await (await send(video)).json(), { saved: true })
    assert.equal(lookups, 4)
    assert.deepEqual(rows.get(videoId)?.video, { cloudName: 'test-cloud', publicId, sha256: hash })
    assert.ok([...rows.values()].every(row => row.status === 'pending_review' && row.consentAt instanceof Date))
  } finally {
    await api.close()
  }
})
