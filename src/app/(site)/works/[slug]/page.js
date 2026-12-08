import Link from 'next/link';
import { notFound } from 'next/navigation';
import s from '@/components/site/site.module.css';
import { Cta, Prose, Tags } from '@/components/site/Cards';
import { getBySlug, getPublished, getSettings } from '@/lib/data';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const work = await getBySlug('projects', slug);
  if (!work) return { title: 'Project not found' };
  return {
    title: work.title,
    description: work.summary,
    openGraph: work.coverImage ? { images: [work.coverImage] } : undefined,
  };
}

export default async function WorkPage({ params }) {
  const { slug } = await params;
  const [work, all, settings] = await Promise.all([getBySlug('projects', slug), getPublished('projects'), getSettings()]);
  if (!work) notFound();

  const idx = all.findIndex((w) => w.id === work.id);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;

  return (
    <div className={s.container}>
      <article className={s.article}>
        <Link href="/works" className={s.back}>
          ← All works
        </Link>
        {work.category && <p className={s.eyebrow}>{work.category}</p>}
        <h1 className={s.pageTitle} style={{ margin: '0 0 12px' }}>
          {work.title}
        </h1>
        {work.subtitle && <p className={s.lead}>{work.subtitle}</p>}
        <div style={{ marginTop: 20 }}>
          <Tags tags={work.tags} />
        </div>
        {work.metricValue && (
          <div className={s.metric}>
            <span className={s.metricValue}>{work.metricValue}</span>
            <span className={s.metricLabel}>{work.metricLabel}</span>
          </div>
        )}
        {work.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={work.coverImage} alt={work.title} className={s.cover} />
        )}
        {work.summary && <p className={s.lead} style={{ marginBottom: 24 }}>{work.summary}</p>}
        <Prose text={work.description} />
        <div className={s.actions}>
          {work.liveUrl && (
            <a href={work.liveUrl} target="_blank" rel="noopener noreferrer" className={s.button}>
              Visit live site
            </a>
          )}
          {work.repoUrl && (
            <a href={work.repoUrl} target="_blank" rel="noopener noreferrer" className={s.buttonGhost}>
              Source code
            </a>
          )}
        </div>
        {next && (
          <Link href={`/works/${next.slug}`} className={s.nextProject}>
            <span className={s.counter}>Next project</span>
            <strong>{next.title} →</strong>
          </Link>
        )}
      </article>
      <Cta settings={settings} />
    </div>
  );
}
