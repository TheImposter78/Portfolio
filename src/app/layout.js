import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Ritish K.c. | Portfolio', template: '%s | Ritish K.c.' },
  description: 'Selected work, services and contact details of Ritish K.c.',
};

export const viewport = { themeColor: '#0a0a0b' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
