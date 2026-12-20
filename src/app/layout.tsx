import type { Metadata } from 'next';
import '@fontsource-variable/manrope/wght.css';
import '@/styles/site.css';

export const metadata: Metadata = {
  title: 'TJP Aquifer — The Fluid Experience',
  description: 'More Than Water. A cinematic introduction to water supply, purification, business and learning.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
