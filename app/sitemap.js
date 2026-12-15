export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const paths = ['', '/about', '/contact', '/privacy', '/terms']; // tool pages require sign-in, so they are not listed
  return paths.map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: 'monthly', priority: path === '' ? 1 : 0.7 }));
}
