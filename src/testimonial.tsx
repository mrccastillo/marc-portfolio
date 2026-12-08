import { StrictMode, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { LuArrowLeft, LuFileText, LuUpload, LuVideo } from 'react-icons/lu'
import { maxVideoBytes, maxVideoMegabytes, videoFormats } from './testimonialRules'
import './index.css'
import './testimonial.css'

const endpoint = './api/testimonials'
const videoChunkBytes = 20 * 1024 * 1024

type FormStatus = 'loading' | 'offline' | 'text' | 'text-and-video'

async function sendTestimonial(payload: object) {
  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  })
  const result = await response.json().catch(() => null) as {
    saved?: boolean
    upload?: { url: string, fields: Record<string, string> }
    error?: string
  } | null
  if (!response.ok || !result) throw new Error(result?.error || 'Your testimonial could not be sent. Please try again.')
  return result
}

export function TestimonialPage() {
  const [status, setStatus] = useState<FormStatus>('loading')
  const [kind, setKind] = useState<'text' | 'video'>('text')
  const [videoName, setVideoName] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const submissionId = useRef<string | undefined>(undefined)

  useEffect(() => {
    const controller = new AbortController()

    async function loadForm() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal })
        if (!response.ok) throw new Error('The form could not be loaded')
        const { videoAvailable } = await response.json()
        setStatus(videoAvailable ? 'text-and-video' : 'text')
      } catch {
        if (!controller.signal.aborted) setStatus('offline')
      }
    }

    void loadForm()
    return () => controller.abort()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    setError('')

    const form = new FormData(event.currentTarget)
    const video = form.get('video')
    if (video instanceof File && video.size > maxVideoBytes) {
      setError(`Choose a video up to ${maxVideoMegabytes} MB.`)
      return
    }

    submissionId.current ??= crypto.randomUUID()
    const payload = {
      id: submissionId.current,
      kind,
      name: form.get('name'),
      affiliation: form.get('affiliation'),
      consent: form.get('consent'),
    }
    setSending(true)
    try {
      if (kind === 'text') {
        const result = await sendTestimonial({ ...payload, body: form.get('body') })
        if (result.saved !== true) throw new Error('Your testimonial could not be saved. Please try again.')
      } else {
        const extension = video instanceof File ? /\.([a-z0-9]+)$/i.exec(video.name)?.[1].toLowerCase() : undefined
        if (!(video instanceof File) || !video.size || !extension || !videoFormats.includes(extension)) {
          throw new Error('Choose a video in MP4, MOV, M4V or WebM format.')
        }
        const digest = await crypto.subtle.digest('SHA-256', await video.arrayBuffer())
        const sha256 = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
        const prepared = await sendTestimonial({ ...payload, bytes: video.size, sha256 })
        if (prepared.saved !== true) {
          if (!prepared.upload) throw new Error('The upload could not be started. Please try again.')
          const upload = new FormData()
          for (const [key, value] of Object.entries(prepared.upload.fields)) upload.set(key, value)
          const uploadId = video.size > videoChunkBytes ? crypto.randomUUID() : null
          for (let start = 0; start < video.size; start += videoChunkBytes) {
            const end = Math.min(start + videoChunkBytes, video.size)
            const headers = uploadId ? {
              'X-Unique-Upload-Id': uploadId,
              'Content-Range': `bytes ${start}-${end - 1}/${video.size}`,
            } : undefined
            const file = uploadId ? video.slice(start, end, video.type) : video
            upload.set('file', file, `testimonial.${extension}`)
            const response = await fetch(prepared.upload.url, { method: 'POST', headers, body: upload, signal: AbortSignal.timeout(120_000) })
            if (response.status === 409) break
            if (!response.ok) throw new Error('The video could not be uploaded. Try an MP4 or send a written testimonial.')
          }
          const completed = await sendTestimonial({ id: payload.id, action: 'complete-video' })
          if (completed.saved !== true) throw new Error('The upload could not be confirmed. Please try again.')
        }
      }
      setSent(true)
    } catch (error) {
      setError(error instanceof Error && error.name === 'Error'
        ? error.message
        : 'Your testimonial could not be sent. Check your connection and try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="testimonial-page">
      <header className="testimonial-header">
        <a href="./"><LuArrowLeft aria-hidden="true" /> Back to portfolio</a>
      </header>
      <main className="testimonial-layout" aria-labelledby="testimonial-title">
        <div className="testimonial-intro">
          <h1 id="testimonial-title">Leave a<br /> testimonial</h1>
          <p>If we’ve worked together, I’d love to hear what stood out to you. Thanks for taking the time to share.</p>
        </div>

        {sent ? (
          <div className="testimonial-message">
            <h2 tabIndex={-1} ref={heading => heading?.focus()}>Thanks for sharing.</h2>
            <p>I’ve received your testimonial and will review it before sharing it on my portfolio.</p>
            <a href="./">Back to the portfolio</a>
          </div>
        ) : status === 'text' || status === 'text-and-video' ? (
          <form className="testimonial-form" onSubmit={submit} onChange={() => { submissionId.current = undefined }}>
            <fieldset className="testimonial-fields" disabled={sending}>
              <fieldset className="testimonial-kind" aria-describedby={status === 'text' ? 'video-unavailable' : undefined}>
                <legend>How would you like to share?</legend>
                <div className="testimonial-options">
                  <label><input type="radio" name="kind" value="text" checked={kind === 'text'} onChange={() => setKind('text')} /><LuFileText aria-hidden="true" /> Written</label>
                  <label><input type="radio" name="kind" value="video" checked={kind === 'video'} disabled={status === 'text'} onChange={() => setKind('video')} /><LuVideo aria-hidden="true" /> Video</label>
                </div>
                {status === 'text' && <p className="testimonial-hint" id="video-unavailable">Video uploads are currently unavailable.</p>}
              </fieldset>

              <div className="testimonial-identity">
                <div className="testimonial-field">
                  <label htmlFor="testimonial-name">Your name</label>
                  <input id="testimonial-name" name="name" autoComplete="name" maxLength={100} required />
                </div>
                <div className="testimonial-field">
                  <label htmlFor="testimonial-affiliation">Role or company <span>(optional)</span></label>
                  <input id="testimonial-affiliation" name="affiliation" maxLength={120} />
                </div>
              </div>

              <div className="testimonial-field" hidden={kind !== 'text'}>
                <label htmlFor="testimonial-body">Your testimonial</label>
                <textarea id="testimonial-body" name="body" rows={5} maxLength={2000} disabled={kind !== 'text'} required={kind === 'text'} aria-describedby="testimonial-writing-hint" />
                <p className="testimonial-hint" id="testimonial-writing-hint">Try describing what we worked on together and what stood out. Up to 2,000 characters.</p>
              </div>

              <div className="testimonial-field" hidden={kind !== 'video'}>
                <label htmlFor="testimonial-video">Your video</label>
                <div className="testimonial-upload">
                  <input id="testimonial-video" name="video" type="file" accept={videoFormats.map(format => `.${format}`).join(',')} disabled={kind !== 'video'} required={kind === 'video'} aria-describedby="testimonial-video-hint" onChange={event => setVideoName(event.currentTarget.files?.[0]?.name ?? '')} />
                  <LuUpload className="testimonial-upload-icon" aria-hidden="true" />
                  <div className="testimonial-upload-copy">
                    <strong aria-hidden="true">{videoName || 'Choose a video'}</strong>
                    <p className="testimonial-hint" id="testimonial-video-hint">{videoName ? 'Choose a different video to replace it.' : `MP4, MOV, M4V or WebM. Up to ${maxVideoMegabytes} MB.`}</p>
                  </div>
                </div>
              </div>

              <label className="testimonial-consent">
                <input name="consent" type="checkbox" value="yes" required />
                <span>I give Marc permission to share my testimonial and name on his portfolio.</span>
              </label>
            </fieldset>

            <div className="testimonial-actions">
              <button type="submit" disabled={sending}>Send testimonial</button>
              {sending && <p role="status">{kind === 'video' ? 'Uploading your video…' : 'Sending your testimonial…'}</p>}
              {error && <p className="testimonial-error" role="alert">{error}</p>}
            </div>
          </form>
        ) : (
          <div className="testimonial-message" role="status">
            {status === 'loading' ? <p>Loading the form…</p> : <><h2>The form is unavailable</h2><p>Please reload this page and try again later.</p></>}
          </div>
        )}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><TestimonialPage /></StrictMode>,
)
