# invitesready

React app for one-time invite templates and shareable invite links. The API is in [invites-be](https://github.com/vishnupv1/invites-be).

```bash
npm install
npm run dev
```

The dev server proxies `/api` and `/media` to `http://127.0.0.1:4010`. Start the API first. Paid templates open Razorpay Checkout; the API creates and verifies each payment before recording the purchase.

## Tests

```bash
node --test src/lib/*.test.mjs
```

Every design loads on its own. Import designs from `src/components/designs.tsx`, never from their own file, or every guest downloads them. A test checks this.

A new design needs two stills for its card: `public/covers/<id>.webp` for the opening, and `public/covers/inside/<id>.webp` for the page after it. Pictures must be under 400 KB. A test checks both.
