'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, Button, Group, Skeleton, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { doc, getDoc, writeBatch } from 'firebase/firestore';
import { IconArrowUpRight, IconBriefcase, IconCheck, IconClock, IconMail, IconPlus, IconSparkles, IconTimeline } from '@tabler/icons-react';
import { useAuth } from '@/context/AuthContext';
import { useAdminData } from '@/context/AdminDataContext';
import { sampleExperience, sampleFaqs, sampleServices, sampleSettings, sampleWorks } from '@/lib/sample';
import { db } from '@/lib/firebase';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import CountUp from '@/components/admin/CountUp';
import a from '@/components/admin/admin.module.css';

function timestampValue(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Date.parse(value) || 0;
  if (value && typeof value.toMillis === 'function') return value.toMillis();
  return 0;
}

function formatDate(value, options = { month: 'short', day: 'numeric' }) {
  const timestamp = timestampValue(value);
  return timestamp ? new Date(timestamp).toLocaleDateString(undefined, options) : '—';
}

function StatCard({ label, value, hint, href, icon: Icon }) {
  return (
    <Link href={href} className={a.statLink} aria-label={`${label}: ${value}. ${hint}`}>
      <article className={`${a.glass} ${a.stat}`}>
        <div className={a.statTop}>
          <span className={a.statLabel}>{label}</span>
          <span className={a.statIcon} aria-hidden="true">
            <Icon size={17} stroke={1.8} />
          </span>
        </div>
        <span className={a.statValue}>
          <CountUp value={value} />
        </span>
        <span className={a.statHint}>{hint}</span>
      </article>
    </Link>
  );
}

function EmptyNotice({ children }) {
  return (
    <div className={a.managerEmpty} role="status">
      {children}
    </div>
  );
}

function LoadingRows({ count = 3 }) {
  return (
    <div className={a.list} role="status" aria-label="Loading records">
      {Array.from({ length: count }, (_, index) => (
        <div className={a.listRow} key={index}>
          <Skeleton height={38} width={38} radius="md" />
          <div className={a.listMain}>
            <Skeleton height={11} width="42%" radius="xl" mb={8} />
            <Skeleton height={9} width="76%" radius="xl" />
          </div>
          <Skeleton height={9} width={42} radius="xl" />
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data, loaded, error, refresh } = useAdminData();
  const { user } = useAuth();
  const [seeding, setSeeding] = useState(false);

  const works = data.projects || [];
  const services = data.services || [];
  const experience = data.experience || [];
  const faqs = data.faqs || [];
  const messages = [...(data.messages || [])].sort((x, y) => timestampValue(y.createdAt) - timestampValue(x.createdAt));
  const recentProjects = [...works]
    .sort((x, y) => timestampValue(y.updatedAt || y.createdAt) - timestampValue(x.updatedAt || x.createdAt))
    .slice(0, 4);
  const publishedProjects = works.filter((item) => item.published).length;
  const draftProjects = works.length - publishedProjects;
  const publishedServices = services.filter((item) => item.published).length;
  const draftServices = services.length - publishedServices;
  const publishedExperience = experience.filter((item) => item.published).length;
  const draftExperience = experience.length - publishedExperience;
  const publishedFaqs = faqs.filter((item) => item.published).length;
  const draftFaqs = faqs.length - publishedFaqs;
  const unread = messages.filter((message) => !message.read).length;
  const publishedContent = publishedProjects + publishedServices + publishedExperience + publishedFaqs;
  const draftContent = draftProjects + draftServices + draftExperience + draftFaqs;
  const allContent = publishedContent + draftContent;
  const publishedPercent = allContent ? (publishedContent / allContent) * 100 : 0;
  const draftPercent = allContent ? (draftContent / allContent) * 100 : 0;
  const firstName = user?.displayName?.trim().split(/\s+/)[0];
  const isEmpty = loaded && !error && works.length === 0 && services.length === 0 && experience.length === 0 && faqs.length === 0;

  async function loadSample() {
    setSeeding(true);
    try {
      const settings = await getDoc(doc(db, 'settings', 'site'));
      const batch = writeBatch(db);
      if (!settings.exists()) batch.set(doc(db, 'settings', 'site'), sampleSettings);
      sampleWorks.forEach(({ id, ...rest }) => batch.set(doc(db, 'projects', id), rest));
      sampleServices.forEach(({ id, ...rest }) => batch.set(doc(db, 'services', id), rest));
      sampleFaqs.forEach(({ id, ...rest }) => batch.set(doc(db, 'faqs', id), rest));
      sampleExperience.forEach(({ id, ...rest }) => batch.set(doc(db, 'experience', id), rest));
      await batch.commit();
      await refresh();
      notifications.show({ color: 'green', message: 'Sample content added. Edit or delete it any time.' });
    } catch (err) {
      notifications.show({ color: 'red', title: 'Could not add sample content', message: err.message });
    } finally {
      setSeeding(false);
    }
  }

  return (
    <Stack gap="lg" className={a.dashboardEntrance}>
      <AdminPageHeader
        eyebrow="Studio overview"
        title={firstName ? `Good to see you, ${firstName}.` : 'Your work, in focus.'}
        description="A live snapshot of the content, messages and updates across your portfolio."
      >
        <Button component="a" href="/" target="_blank" rel="noreferrer" variant="default" rightSection={<IconArrowUpRight size={16} />}>
          View live site
        </Button>
      </AdminPageHeader>

      <section className={`${a.glass} ${a.hero}`} aria-labelledby="dashboard-hero-title">
        <div className={a.heroCopy}>
          <span className={a.eyebrow}>Your portfolio control room</span>
          <h2 className={a.heroTitle} id="dashboard-hero-title">
            Build a <em>body of work</em> worth remembering.
          </h2>
          <p className={a.heroDescription}>
            Keep your projects, services and studio story in one considered place. Every number here is drawn from your Firestore content.
          </p>
          <div className={a.heroActions}>
            <Button component={Link} href="/admin/works" leftSection={<IconPlus size={16} />}>
              Add a project
            </Button>
            <Button component={Link} href="/admin/settings" variant="default">
              Edit your website
            </Button>
          </div>
        </div>
        <div className={a.heroAside}>
          <div className={a.heroNote}>
            <span className={a.heroNoteLabel}>Published projects</span>
            <strong className={a.heroNoteValue}>
              {loaded ? <><CountUp value={publishedProjects} /> <span>of {works.length}</span></> : '—'}
            </strong>
            <span className={a.heroNoteHint}>{loaded ? 'Your work, live on the portfolio' : 'Loading your portfolio data'}</span>
          </div>
        </div>
      </section>

      {isEmpty && (
        <Alert className={a.loadError} color="pink" variant="light" title="Your content library is empty">
          <Group justify="space-between" gap="sm">
            <Text size="sm">You can add your own work now, or seed optional sample records to explore the CMS.</Text>
            <Button size="xs" loading={seeding} onClick={loadSample}>
              Add sample content
            </Button>
          </Group>
        </Alert>
      )}

      {loaded ? (
        <section className={a.statsGrid} aria-label="Portfolio statistics">
          <StatCard label="Total projects" value={works.length} hint={`${publishedProjects} published · ${draftProjects} drafts`} href="/admin/works" icon={IconBriefcase} />
          <StatCard label="Published projects" value={publishedProjects} hint="Visible on your portfolio" href="/admin/works" icon={IconCheck} />
          <StatCard label="Draft projects" value={draftProjects} hint="Only visible in the CMS" href="/admin/works" icon={IconClock} />
          <StatCard label="Total services" value={services.length} hint={`${publishedServices} published · ${draftServices} drafts`} href="/admin/services" icon={IconSparkles} />
          <StatCard label="Unread messages" value={unread} hint={`${messages.length} messages in your inbox`} href="/admin/messages" icon={IconMail} />
          <StatCard label="Experience records" value={experience.length} hint={`${publishedExperience} published · ${draftExperience} drafts`} href="/admin/experience" icon={IconTimeline} />
        </section>
      ) : (
        <section className={a.statsGrid} aria-label="Loading portfolio statistics" role="status">
          {Array.from({ length: 6 }, (_, index) => (
            <div className={`${a.glass} ${a.stat}`} key={index}>
              <Skeleton height={11} width="55%" radius="xl" />
              <Skeleton height={38} width="42%" radius="sm" mt={18} mb={8} />
              <Skeleton height={9} width="72%" radius="xl" />
            </div>
          ))}
        </section>
      )}

      <section className={a.dashboardGrid}>
        <article className={`${a.glass} ${a.sectionCard}`}>
          <div className={a.sectionHead}>
            <div>
              <h2 className={a.sectionTitle}>Recent messages</h2>
              <p className={a.sectionHint}>The latest notes sent from your contact page.</p>
            </div>
            <Button component={Link} href="/admin/messages" variant="subtle" size="xs">
              View inbox
            </Button>
          </div>
          {!loaded ? (
            <LoadingRows count={3} />
          ) : messages.length === 0 ? (
            <EmptyNotice>No contact messages yet.</EmptyNotice>
          ) : (
            <div className={a.list}>
              {messages.slice(0, 4).map((message) => (
                <Link href="/admin/messages" className={a.listRow} key={message.id}>
                  {!message.read && <span className={a.unreadDot} aria-label="Unread" />}
                  <span className={a.listIcon} aria-hidden="true">
                    <IconMail size={17} stroke={1.7} />
                  </span>
                  <span className={a.listMain}>
                    <span className={a.listTitle}>{message.name || 'New contact'}</span>
                    <span className={a.listMeta}>{message.message || 'No message text'}</span>
                  </span>
                  <time className={a.listDate} dateTime={timestampValue(message.createdAt) ? new Date(timestampValue(message.createdAt)).toISOString() : undefined}>
                    {formatDate(message.createdAt)}
                  </time>
                </Link>
              ))}
            </div>
          )}
        </article>

        <article className={`${a.glass} ${a.sectionCard}`}>
          <div className={a.sectionHead}>
            <div>
              <h2 className={a.sectionTitle}>Publishing overview</h2>
              <p className={a.sectionHint}>Published and draft records across projects and services.</p>
            </div>
          </div>
          <div className={a.overviewRows}>
            <div>
              <div className={a.overviewLine}>
                <span>Published</span>
                <strong>{publishedContent}</strong>
              </div>
              <div className={a.overviewBar} role="progressbar" aria-label="Published content" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(publishedPercent)}>
                <div className={a.overviewFill} style={{ width: `${publishedPercent}%` }} />
              </div>
            </div>
            <div>
              <div className={a.overviewLine}>
                <span>Drafts</span>
                <strong>{draftContent}</strong>
              </div>
              <div className={a.overviewBar} role="progressbar" aria-label="Draft content" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(draftPercent)}>
                <div className={`${a.overviewFill} ${a.overviewFillDraft}`} style={{ width: `${draftPercent}%` }} />
              </div>
            </div>
          </div>
          <div className={a.quickActions}>
            <Link href="/admin/works" className={a.quickAction}>
              <span>Manage works and projects</span>
              <IconArrowUpRight size={16} />
            </Link>
            <Link href="/admin/services" className={a.quickAction}>
              <span>Review your services</span>
              <IconArrowUpRight size={16} />
            </Link>
            <Link href="/admin/experience" className={a.quickAction}>
              <span>Update your résumé</span>
              <IconArrowUpRight size={16} />
            </Link>
          </div>
        </article>
      </section>

      <section className={`${a.glass} ${a.sectionCard}`}>
        <div className={a.sectionHead}>
          <div>
            <h2 className={a.sectionTitle}>Recently updated projects</h2>
            <p className={a.sectionHint}>Your most recently changed work, using its Firestore update date.</p>
          </div>
          <Button component={Link} href="/admin/works" variant="subtle" size="xs">
            All projects
          </Button>
        </div>
        {!loaded ? (
          <LoadingRows count={3} />
        ) : recentProjects.length === 0 ? (
          <EmptyNotice>No projects to show yet.</EmptyNotice>
        ) : (
          <div className={a.list}>
            {recentProjects.map((project) => (
              <Link href="/admin/works" className={a.listRow} key={project.id}>
                <span className={a.listIcon} aria-hidden="true">
                  <IconBriefcase size={17} stroke={1.7} />
                </span>
                <span className={a.listMain}>
                  <span className={a.listTitle}>{project.title || 'Untitled project'}</span>
                  <span className={a.listMeta}>{project.subtitle || project.category || (project.published ? 'Published project' : 'Draft project')}</span>
                </span>
                <span className={`${a.statusButton} ${a.statusBadge} ${project.published ? a.statusPublished : ''}`}>
                  <span className={a.statusDot} />
                  {project.published ? 'Published' : 'Draft'}
                </span>
                <time className={a.listDate} dateTime={timestampValue(project.updatedAt || project.createdAt) ? new Date(timestampValue(project.updatedAt || project.createdAt)).toISOString() : undefined}>
                  {formatDate(project.updatedAt || project.createdAt)}
                </time>
              </Link>
            ))}
          </div>
        )}
      </section>
    </Stack>
  );
}
