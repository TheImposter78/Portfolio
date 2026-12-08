import s from '@/components/site/site.module.css';
import { Cta, Prose, Resume } from '@/components/site/Cards';
import { DEFAULT_NAME, getPublished, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata = { title: 'About' };

export default async function AboutPage() {
  const [settings, experience] = await Promise.all([getSettings(), getPublished('experience')]);
  const name = settings.name || DEFAULT_NAME;
  return (
    <div className={s.container}>
      <h1 className={s.pageTitle}>{settings.aboutHeadline || `I'm ${name.split(' ')[0]}.`}</h1>
      <div className={s.section} style={{ paddingTop: 48 }}>
        <div className={s.aboutGrid}>
          <div>
            {settings.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.photo} alt={name} className={s.photo} />
            )}
          </div>
          <div>
            {settings.about ? <Prose text={settings.about} /> : <p className={s.empty}>About text coming soon.</p>}
            {settings.location && <p className={s.lead}>Based in {settings.location}</p>}
          </div>
        </div>
      </div>
      <section className={s.section}>
        <div className={s.sectionHead}>
          <div>
            <p className={s.eyebrow}>Résumé</p>
            <h2 className={s.sectionTitle}>The short version.</h2>
          </div>
        </div>
        <Resume settings={settings} experience={experience} />
      </section>
      <Cta settings={settings} />
    </div>
  );
}
