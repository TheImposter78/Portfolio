import Link from 'next/link';
import s from './site.module.css';
import { DEFAULT_NAME } from '@/lib/data';

export default function Footer({ settings, services = [] }) {
  const name = settings.name || DEFAULT_NAME;
  const socials = [
    { label: 'LinkedIn', url: settings.linkedin },
    { label: 'GitHub', url: settings.github },
    { label: 'Twitter / X', url: settings.twitter },
    { label: 'Instagram', url: settings.instagram },
  ].filter((x) => x.url);

  return (
    <footer className={s.footer}>
      <div className={s.container}>
        <div className={s.footerGrid}>
          <div>
            <p className={s.footerBrand}>{name}</p>
            {settings.availability && <p>{settings.availability}</p>}
            {settings.email && (
              <p>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </p>
            )}
          </div>
          <div>
            <p className={s.footerHead}>Site</p>
            <ul className={s.footerList}>
              <li><Link href="/works">Works</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <p className={s.footerHead}>Services</p>
            <ul className={s.footerList}>
              {services.slice(0, 5).map((sv) => (
                <li key={sv.id}>
                  <Link href={`/services#${sv.slug}`}>{sv.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={s.footerHead}>Follow</p>
            <ul className={s.footerList}>
              {socials.map((x) => (
                <li key={x.label}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={s.footerBottom}>
          <span>
            © {new Date().getFullYear()} {name}
          </span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
