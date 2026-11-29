export default function manifest() {
  return {
    name: 'The New Era Fantasy Football',
    short_name: 'New Era',
    description: 'NFIF, Only Kangaroos and NE2K in one place.',
    start_url: '/',
    display: 'standalone',
    background_color: '#10131C',
    theme_color: '#10131C',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
}
