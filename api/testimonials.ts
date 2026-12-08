import { createTestimonialApi } from '../server/testimonials.ts'

const api = createTestimonialApi(process.env)

export default { fetch: api.fetch }
