## TrustLens AI – Image Authenticity Verifier (Frontend MVP)

Single-page Next.js + TypeScript + Tailwind + shadcn/ui frontend for a hackathon-ready image/document authenticity checker. The UI mirrors a bank-grade verification flow with Azure branding cues: upload, verify, loading state, result card, how-it-works, and footer credits.

### What’s included
- Sticky header with AI-themed logo and anchors to in-page sections [src/app/page.tsx](src/app/page.tsx)
- Hero explaining value prop and supported formats
- Upload card with drag-and-drop, file picker, inline validation, and selected-file summary
- Verify action with loading copy (“Analyzing visual patterns and metadata using Microsoft Azure AI”), mocked result generator, and clear error handling placeholder
- Result card: authenticity status, confidence bar, AI explanation, Azure attribution line
- “How it works” 3-step section and concise About blurb; footer credits Team LEGITCODER

### Stack
- Next.js (App Router), TypeScript
- Tailwind CSS 3 + shadcn/ui-compatible tokens [src/app/globals.css](src/app/globals.css) and [tailwind.config.ts](tailwind.config.ts)
- Utility helpers (class merge) [src/lib/utils.ts](src/lib/utils.ts)

### Running locally
Prereqs: Node 18+ and npm.

```bash
npm install
npm run dev
```
Visit http://localhost:3000.

### Building
```bash
npm run build
npm run start
```

### Hooking up the backend
- Wire the Verify button to your API (e.g., `POST /api/verify`) sending `FormData` with the uploaded file.
- Replace the mocked verification block in [src/app/page.tsx](src/app/page.tsx) with a real `fetch`/`axios` call; surface success (status, confidence, explanation) and errors.

### Project structure (top-level)
- [src/app/page.tsx](src/app/page.tsx): Entire single-page experience (header, upload, loading state, result, how-it-works, about, footer)
- [src/app/layout.tsx](src/app/layout.tsx): Root layout, metadata
- [src/app/globals.css](src/app/globals.css): Tailwind base, shadcn tokens, palette
- [tailwind.config.ts](tailwind.config.ts): Tailwind theme and plugins
- [components.json](components.json): shadcn/ui config
- [src/lib/utils.ts](src/lib/utils.ts): `cn` helper

### Notes
- Current verification is mocked for demo speed. Connect to Azure Vision + Azure OpenAI for production judging.
- Keep the single-page flow; avoid login/history to match MVP scope.
