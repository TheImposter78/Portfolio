import s from '@/components/site/site.module.css';
import { Cta, Faq, ServiceRows } from '@/components/site/Cards';
import { getPublished, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata = { title: 'Services' };

export default async function ServicesPage() {
  const [services, faqs, settings] = await Promise.all([getPublished('services'), getPublished('faqs'), getSettings()]);
  return (
    <div className={s.container}>
      <h1 className={s.pageTitle}>Services</h1>
      <p className={s.lead}>How I can help, from first idea to launch day and after.</p>
      <div className={s.section} style={{ paddingTop: 56 }}>
        {services.length === 0 ? <p className={s.empty}>Services coming soon.</p> : <ServiceRows services={services} linkTo={false} showDetails />}
      </div>
      {faqs.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2 className={s.sectionTitle}>Questions, answered.</h2>
          </div>
          <Faq faqs={faqs} />
        </section>
      )}
      <Cta settings={settings} />
    </div>
  );
}
