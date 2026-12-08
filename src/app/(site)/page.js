import Link from 'next/link';
import s from '@/components/site/site.module.css';
import { Cta, Faq, FeaturedWork, Resume, ServiceRows, Tags } from '@/components/site/Cards';
import { DEFAULT_NAME, getPublished, getSettings } from '@/lib/data';

export const revalidate = 60;

export default async function HomePage() {
  const [settings, works, services, faqs, experience] = await Promise.all([
    getSettings(),
    getPublished('projects'),
    getPublished('services'),
    getPublished('faqs'),
    getPublished('experience'),
  ]);

  const name = settings.name || DEFAULT_NAME;
  const featured = (works.some((w) => w.featured) ? works.filter((w) => w.featured) : works).slice(0, 6);

  return (
    <div className={s.container}>
      {/* Hero */}
      <section className={s.hero}>
        {settings.availability && (
          <span className={s.pill}>
            <span className={s.dot} /> {settings.availability}
          </span>
        )}
        <h1 className={s.heroName}>
          {name.replace(/\.$/, '')}
          <em>.</em>
        </h1>
        <div className={s.heroRow}>
          {settings.avatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.avatar} alt={name} className={s.avatar} />
          )}
          {settings.role && <span className={s.role}>{settings.role}</span>}
        </div>
        <div className={s.heroActions}>
          <Link href="/works" className={s.button}>
            View my work
          </Link>
          <Link href="/contact" className={s.buttonGhost}>
            Get in touch
          </Link>
        </div>
        {settings.intro && <p className={s.intro}>{settings.intro}</p>}
      </section>

      {/* Selected work */}
      {featured.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <div>
              <p className={s.eyebrow}>Selected work ({works.length})</p>
              <h2 className={s.sectionTitle}>Recent projects, each built from scratch.</h2>
            </div>
            <Link href="/works" className={s.link}>
              All {works.length} projects →
            </Link>
          </div>
          {featured.map((w, i) => (
            <FeaturedWork key={w.id} work={w} index={i} total={featured.length} />
          ))}
        </section>
      )}

      {/* Services */}
      {services.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <div>
              <p className={s.eyebrow}>Services</p>
              <h2 className={s.sectionTitle}>What I can do for you.</h2>
            </div>
            <Link href="/services" className={s.link}>
              All services →
            </Link>
          </div>
          <ServiceRows services={services} />
        </section>
      )}

      {/* About + resume */}
      {(settings.about || experience.length > 0) && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <div>
              <p className={s.eyebrow}>About</p>
              <h2 className={s.sectionTitle}>{settings.aboutHeadline || `I'm ${name.split(' ')[0]}.`}</h2>
              {settings.about && <p className={s.lead}>{settings.about.split(/\n\s*\n/)[0]}</p>}
            </div>
            <Link href="/about" className={s.link}>
              About me →
            </Link>
          </div>
          <Resume settings={settings} experience={experience} />
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <div>
              <p className={s.eyebrow}>FAQ</p>
              <h2 className={s.sectionTitle}>Questions, answered.</h2>
            </div>
          </div>
          <Faq faqs={faqs} />
        </section>
      )}

      <Cta settings={settings} />
    </div>
  );
}
