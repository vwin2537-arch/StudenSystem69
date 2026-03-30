import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ระบบรายงานการปฏิบัติงาน อุทยานแห่งชาติเอราวัณ',
    short_name: 'Erawan Work App',
    description: 'ระบบวางแผนวันปฏิบัติงาน เช็คชื่อ และรายงานผลการปฏิบัติงานแบบ PWA',
    start_url: '/',
    display: 'standalone',
    background_color: '#f2f7f2',
    theme_color: '#304631',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/apple-icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
