// Public (read-only) data helpers. Used by server components on the public site.
import { collection, doc, getDoc, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from './firebase';

const toItem = (d) => ({ id: d.id, ...d.data() });

// Items with an "order" number come first (low to high), then newest first.
const byOrder = (a, b) => {
  const ao = Number.isFinite(a.order) ? a.order : 9999;
  const bo = Number.isFinite(b.order) ? b.order : 9999;
  return ao - bo || (b.createdAt ?? 0) - (a.createdAt ?? 0);
};

export async function getPublished(col) {
  try {
    const snap = await getDocs(query(collection(db, col), where('published', '==', true)));
    return snap.docs.map(toItem).sort(byOrder);
  } catch (err) {
    console.error(`getPublished(${col}) failed:`, err.message);
    return [];
  }
}

export async function getBySlug(col, slug) {
  try {
    const snap = await getDocs(
      query(collection(db, col), where('slug', '==', slug), where('published', '==', true), limit(1))
    );
    return snap.empty ? null : toItem(snap.docs[0]);
  } catch (err) {
    console.error(`getBySlug(${col}) failed:`, err.message);
    return null;
  }
}

export async function getSettings() {
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    return snap.exists() ? snap.data() : {};
  } catch (err) {
    console.error('getSettings failed:', err.message);
    return {};
  }
}

export const DEFAULT_NAME = 'Ritish K.c.';
