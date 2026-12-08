import s from '@/components/site/site.module.css';
import { Cta, WorkCard } from '@/components/site/Cards';
import { getPublished, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata = { title: 'Works' };

export default async function WorksPage() {
  const [works, settings] = await Promise.all([getPublished('projects'), getSettings()]);
  return (
    <div className={s.container}>
      <h1 className={s.pageTitle}>Works ({works.length})</h1>
      <p className={s.lead}>A selection of projects, from first sketch to launch.</p>
      <div className={s.section} style={{ paddingTop: 56 }}>
        {works.length === 0 ? (
          <p className={s.empty}>No projects yet.</p>
        ) : (
          <div className={s.grid}>
            {works.map((w) => (
              <WorkCard key={w.id} work={w} />
            ))}
          </div>
        )}
      </div>
      <Cta settings={settings} />
    </div>
  );
}
