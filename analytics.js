import { inject } from '@vercel/analytics';

// Included by the public-site build only in Vercel's production environment.
inject({ mode: 'production' });
