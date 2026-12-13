import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import PageTransition from '@/components/site/PageTransition';
import ScrollReveal from '@/components/site/ScrollReveal';
import s from '@/components/site/site.module.css';
import { getPublished, getSettings } from '@/lib/data';

export const revalidate = 60;

export default async function SiteLayout({ children }) {
  const [settings, services] = await Promise.all([getSettings(), getPublished('services')]);
  return (
    <div id="top">
      <PageTransition />
      <ScrollReveal />
      <Header name={settings.name} />
      <main className={s.main}>{children}</main>
      <Footer settings={settings} services={services} />
    </div>
  );
}
