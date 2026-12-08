import Link from 'next/link';
import s from './site.module.css';

export function Tags({ tags }) {
  if (!tags?.length) return null;
  return (
    <ul className={s.tags}>
      {tags.map((t) => (
        <li key={t} className={s.tag}>
          {t}
        </li>
      ))}
    </ul>
  );
}

export function Prose({ text = '' }) {
  const paragraphs = text.split(/\n\s*\n/).filter(Boolean);
  return (
    <div className={s.prose}>
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function WorkCard({ work }) {
  return (
    <Link href={`/works/${work.slug}`} className={s.card}>
      <div className={s.cardMedia}>
        {work.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={work.coverImage} alt="" className={s.cardImage} loading="lazy" />
        ) : (
          <div className={s.imagePlaceholder}>No image</div>
        )}
      </div>
      <div>
        <h3 className={s.cardTitle}>{work.title}</h3>
        {work.subtitle && <p className={s.cardText}>{work.subtitle}</p>}
      </div>
      <Tags tags={work.tags} />
    </Link>
  );
}

export function FeaturedWork({ work, index, total }) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <article className={`${s.featured} ${index % 2 === 1 ? s.featuredFlip : ''}`}>
      <div className={s.featuredText}>
        <span className={s.counter}>
          {pad(index + 1)} / {pad(total)}
          {work.category ? `  ·  ${work.category}` : ''}
        </span>
        <h3 className={s.featuredTitle}>{work.title}</h3>
        {work.subtitle && <p className={s.featuredSub}>{work.subtitle}</p>}
        {work.summary && <p className={s.featuredSummary}>{work.summary}</p>}
        <Tags tags={work.tags} />
        {work.metricValue && (
          <div className={s.metric}>
            <span className={s.metricValue}>{work.metricValue}</span>
            <span className={s.metricLabel}>{work.metricLabel}</span>
          </div>
        )}
        <Link href={`/works/${work.slug}`} className={s.link}>
          View case study →
        </Link>
      </div>
      <Link href={`/works/${work.slug}`} className={s.imageLink} aria-label={work.title}>
        {work.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={work.coverImage} alt={work.title} className={s.featuredImage} loading="lazy" />
        ) : (
          <div className={s.imagePlaceholder}>No image</div>
        )}
      </Link>
    </article>
  );
}

export function ServiceRows({ services, linkTo = true, showDetails = false }) {
  return (
    <div className={s.serviceList}>
      {services.map((sv, i) => {
        const Row = linkTo ? Link : 'div';
        const props = linkTo ? { href: `/services#${sv.slug}` } : { id: sv.slug };
        return (
          <Row key={sv.id} className={s.serviceRow} {...props}>
            <span className={s.serviceNum}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className={s.serviceTitle}>{sv.title}</h3>
            <p className={s.serviceText}>{sv.description}</p>
            {showDetails && sv.details && (
              <div className={s.serviceDetails}>
                <Prose text={sv.details} />
              </div>
            )}
          </Row>
        );
      })}
    </div>
  );
}

export function Faq({ faqs }) {
  return (
    <div className={s.faq}>
      {faqs.map((f) => (
        <details key={f.id} className={s.faqItem}>
          <summary>{f.question}</summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function Resume({ settings, experience }) {
  const groups = [
    { label: 'Now', kind: 'now' },
    { label: 'Before', kind: 'before' },
    { label: 'Education', kind: 'education' },
  ];
  const hasAny = experience.length > 0 || settings.skills?.length;
  if (!hasAny) return null;

  return (
    <div className={s.resume}>
      <div className={s.resumeTop}>
        <div>
          <h3 className={s.resumeName}>{settings.name || 'Ritish K.c.'}</h3>
          {settings.role && <span className={s.resumePeriod}>{settings.role}</span>}
        </div>
        {settings.resumeUrl && (
          <a href={settings.resumeUrl} target="_blank" rel="noopener noreferrer" className={s.button}>
            Download CV
          </a>
        )}
      </div>
      {groups.map((g) => {
        const items = experience.filter((e) => e.kind === g.kind);
        if (!items.length) return null;
        return (
          <div key={g.kind} className={s.resumeGroup}>
            <span className={s.resumeLabel}>{g.label}</span>
            <div>
              {items.map((e) => (
                <div key={e.id} className={s.resumeItem}>
                  <strong>
                    {e.title}
                    {e.org ? `, ${e.org}` : ''}
                  </strong>
                  {e.period && <span className={s.resumePeriod}>{e.period}</span>}
                  {e.description && <p>{e.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );
      })}
      {settings.skills?.length > 0 && (
        <div className={s.resumeGroup}>
          <span className={s.resumeLabel}>Tools</span>
          <Tags tags={settings.skills} />
        </div>
      )}
    </div>
  );
}

export function Cta({ settings }) {
  return (
    <section className={s.cta}>
      <h2 className={s.ctaTitle}>
        Your next project starts with <em>one short message.</em>
      </h2>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/contact" className={s.button}>
          Write to me
        </Link>
        {settings.email && (
          <a href={`mailto:${settings.email}`} className={s.buttonGhost}>
            {settings.email}
          </a>
        )}
      </div>
      {settings.availability && <p className={s.ctaMeta}>{settings.availability}</p>}
    </section>
  );
}
