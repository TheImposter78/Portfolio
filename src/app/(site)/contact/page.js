import s from '@/components/site/site.module.css';
import ContactForm from '@/components/site/ContactForm';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const settings = await getSettings();
  const items = [
    { label: 'Email', value: settings.email, href: settings.email && `mailto:${settings.email}` },
    { label: 'LinkedIn', value: settings.linkedin, href: settings.linkedin },
    { label: 'GitHub', value: settings.github, href: settings.github },
    { label: 'Twitter / X', value: settings.twitter, href: settings.twitter },
    { label: 'Location', value: settings.location },
  ].filter((i) => i.value);

  return (
    <div className={s.container}>
      <h1 className={s.pageTitle}>Let&rsquo;s talk.</h1>
      <p className={s.lead}>Write a few lines about your project and I will reply with an honest answer.</p>
      <div className={s.contactGrid}>
        <ContactForm />
        <ul className={s.contactList}>
          {settings.availability && (
            <li>
              <span className={s.contactLabel}>Status</span>
              {settings.availability}
            </li>
          )}
          {items.map((i) => (
            <li key={i.label}>
              <span className={s.contactLabel}>{i.label}</span>
              {i.href ? (
                <a href={i.href} className={s.link} target={i.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
                  {i.value}
                </a>
              ) : (
                i.value
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
