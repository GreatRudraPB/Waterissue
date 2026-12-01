# Niriksha — Grievance Intelligence Command Center

A login-free, multilingual CM Helpline 181 prototype for exploring repeat-service clusters and unverified closure signals. Sample complaints and review decisions are stored in the browser's local storage; this demo does not connect to a government system or backend.

## Run locally

```sh
npm install
npm run dev
```

Create and preview a production build:

```sh
npm run build
npm run preview
```

## Deploy

- **Vercel:** Set the project root to `grievance-command-center`, use `npm run build`, and set the output directory to `dist`.
- **GitHub Pages:** Publish the contents of `grievance-command-center/dist` with a Pages workflow. The relative Vite base supports deployment under a repository subpath.
