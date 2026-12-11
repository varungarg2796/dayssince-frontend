export const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://dayssince-frontend-eight.vercel.app').replace(/\/+$/, '');
export const apiOrigin = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
export const googleSignIn = apiOrigin + '/api/auth/google';
