# React + TypeScript + Vite

## Testimonial submissions

Use Node.js 24.12 or later. Copy the settings from `.env.example` into `.env.local`. Start or restart `npm run dev` after updating the environment.

Share `https://your-domain.example/testimonial.html` directly. For local testing, use `http://127.0.0.1:5173/testimonial.html`. The form stays out of the portfolio navigation and requests exclusion from search results. Anyone with the URL can submit.

Set `MONGODB_URI` to your MongoDB connection string and `MONGODB_DATABASE` to the database name, which defaults to `portfolio`. On Atlas, create a database user with `readWrite` on that database and allow the API host to connect. MongoDB creates the `testimonials` collection on the first valid submission. [Connect to an Atlas cluster](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).

To enable video uploads, use a Cloudinary Image and Video account and copy its cloud name, API key, and API secret from **Settings → API Keys**. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env.local` or the API host’s private environment. The server signs the request, the browser sends the video to Cloudinary as an authenticated asset, and the API verifies it before marking it ready for review. The form accepts videos of up to 100 MB. With the Cloudinary settings blank, it accepts written submissions. [Find your Cloudinary credentials](https://cloudinary.com/documentation/developer_onboarding_faq_find_credentials).

Review documents with `status: 'pending_review'` in MongoDB. The `body` field contains written testimonials. For a Cloudinary video, search for `video.publicId` in the Media Library for `video.cloudName`. Any older Firebase video references retain `video.bucket` and `video.path`. A document with `status: 'uploading'` is awaiting a confirmed upload. Submissions require consent and stay private for manual review.

### Vercel

Use the Vite preset, Node.js 24.x, `npm run build`, and the `dist` output directory. Vercel serves `/api/testimonials` from `api/testimonials.ts`. Add the MongoDB and Cloudinary variables in the project’s Environment Variables settings. Use Preview for a feature-branch deployment and Production for `main`. The function receives the form fields and upload confirmations, while the video goes directly to Cloudinary. Test a written and a video submission on the preview before merging. [Vercel Node.js functions](https://vercel.com/docs/functions/runtimes/node-js) · [Vercel environment variables](https://vercel.com/docs/environment-variables).

### Standalone Node.js host

Run `npm run build` and serve `dist/` over HTTPS. Run `npm start` and proxy the site’s `/api/testimonials` path to the API at `127.0.0.1:8787` on the same origin as the form. Put the MongoDB URI and Cloudinary credentials in the API host’s private environment. [Caddy reverse proxy documentation](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy).

Example Caddyfile for a site and API on the same host:

```caddyfile
portfolio.example.com {
  handle /api/testimonials {
    reverse_proxy 127.0.0.1:8787
  }

  handle {
    root * /srv/portfolio/dist
    file_server
  }
}
```

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
