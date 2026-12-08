import Link from 'next/link';
import s from '@/components/site/site.module.css';

export default function NotFound() {
  return (
    <div className={s.container}>
      <h1 className={s.pageTitle}>Page not found</h1>
      <p className={s.lead}>The page you are looking for does not exist or is not published.</p>
      <div className={s.actions}>
        <Link href="/" className={s.button}>
          Back home
        </Link>
      </div>
    </div>
  );
}
