import { createServer } from 'node:http'
import { createTestimonialApi, handleTestimonialRequest, isTestimonialApiRequest } from './testimonials.ts'

const api = createTestimonialApi(process.env)
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 8787)
const server = createServer((request, response) => {
  if (isTestimonialApiRequest(request)) {
    void handleTestimonialRequest(api, request, response)
    return
  }

  response.writeHead(404).end()
})

server.on('close', api.close)
server.listen(port, host, () => console.log(`Testimonial API listening on ${host}:${port}`))
