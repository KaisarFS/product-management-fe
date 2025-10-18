# Frontend UI

## Features

- Login flow with Google reCAPTCHA v2 (invisible) and JWT persistence in `localStorage`
- Protected dashboard route with session bootstrapping and automatic logout on 401 responses
- Product table with create, update, delete actions and inline feedback states
- Shared Axios client with automatic token injection and error handling

## Getting Started

```bash
npm install
cp .env.example .env.local # update with real values
npm run dev
```

The app expects the backend to run at `VITE_API_URL` (defaults to `http://localhost:4000`). The dev server runs on `http://localhost:5173`.

## Environment Variables

| Key | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API (without trailing slash). |
| `VITE_RECAPTCHA_SITE_KEY` | Google reCAPTCHA v2 site key used on the login form. |

> The backend requires the matching secret key. For hCaptcha support, swap the captcha widget and update the backend keys accordingly.

## Available Scripts

- `npm run dev` – start the Vite dev server
- `npm run build` – create a production build
- `npm run preview` – preview the build locally
- `npm run lint` – run ESLint checks

## Tech Stack

- React 19 with React Router
- Tailwind CSS 3
- react-hook-form for form state
- Axios for HTTP client
- react-google-recaptcha for bot protection
