# Silica UI

Documentation and interactive component showcase for Silica UI 1.2.1.

**Website:** [silica-ui.space](https://silica-ui.space)

## Development

Use Node.js 20 or newer.

```sh
npm ci
npm run dev
```

The development server runs at `http://127.0.0.1:5174`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Check TypeScript |
| `npm run build` | Build the website into `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Build and run the browser tests |
| `npm run catalog:types` | Regenerate package metadata, CSS reference and sitemap |

Install Chromium before running browser tests.

```sh
npx playwright install chromium
```

## Structure

```text
docs-app/
  functions/  Cloudflare Pages middleware
  public/     Cloudflare Pages configuration
  scripts/    Metadata generation
  src/        Website and component documentation
  tests/      Browser regression tests
  vendor/     Pinned Silica UI package
```

The site uses the published Silica UI library package pinned in `vendor/`. Vite generates `dist/` for deployment. The build pre-renders the homepage, documentation, developer guides and all component pages. It also generates a dedicated 404 page. React hydrates the static pages for interactive demos. The browser tests cover both the JavaScript-disabled response and hydration.

Development, typechecking and production builds generate the component reference, CSS bundle data, copyable JavaScript helpers and sitemap from the pinned package.

## Cloudflare Pages

The [release workflow](../.github/workflows/publish.yml) publishes the production build when a matching release commit reaches `main`.

### Setup

1. Create a [Pages Direct Upload project](https://developers.cloudflare.com/pages/get-started/direct-upload/) named `silica-ui` with production branch `main`.
2. Add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` to the repository's GitHub Actions secrets. The token needs the Cloudflare Pages Edit permission.
3. Connect `silica-ui.space` in the Pages project's [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).
4. If the project has a different name, set the GitHub Actions variable `CLOUDFLARE_PAGES_PROJECT`.

### Releases

Use the version from `package.json` and `package-lock.json` in the release commit subject. From the repository root, after reviewing the changes:

```sh
git add -A
git commit -m "release: v1.2.1"
git push origin main
```

The workflow installs dependencies, builds the site, runs the browser tests, and uploads the distribution. GitHub tracks the application source, release workflow and ignore rules. Generated dependencies, builds and test reports stay local.

For future releases, update the package version and lockfile before committing. Update the vendored dependency when upgrading Silica UI itself.

### Manual deployment

From `docs-app`, run `npm run build` and deploy using Wrangler so Cloudflare includes `functions/_middleware.js` with the build:

```sh
npx wrangler pages deploy dist --project-name=silica-ui --branch=main
```

[Cloudflare Pages deployment guide](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
