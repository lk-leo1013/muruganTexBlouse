import {
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc, increment,
} from 'firebase/firestore';
import { db } from './firebase';

const COL = 'blouses';

export async function fetchBlouses({ orderBy = 'created_at', ascending = false, limit } = {}) {
  try {
    const snap = await getDocs(collection(db, COL));
    let data = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    // Client-side sort (avoids needing Firestore composite indexes)
    data.sort((a, b) => {
      const av = a[orderBy] ?? 0;
      const bv = b[orderBy] ?? 0;
      if (typeof av === 'number' || typeof bv === 'number') {
        return ascending ? (Number(av) - Number(bv)) : (Number(bv) - Number(av));
      }
      return ascending ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });

    if (limit) data = data.slice(0, limit);
    return { data, error: null };
  } catch (e) {
    return { data: [], error: e.message };
  }
}

export async function insertBlouse(record) {
  try {
    await addDoc(collection(db, COL), {
      stock: 0,
      sold: 0,
      stockOver: false,
      ...record,
      contactClicks: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    return { error: null };
  } catch (e) {
    return { error: e.message };
  }
}

export async function updateBlouse(id, record) {
  try {
    await updateDoc(doc(db, COL, id), {
      ...record,
      updated_at: new Date().toISOString(),
    });
    return { error: null };
  } catch (e) {
    return { error: e.message };
  }
}

export async function deleteBlouse(id) {
  try {
    await deleteDoc(doc(db, COL, id));
    return { error: null };
  } catch (e) {
    return { error: e.message };
  }
}

// Called every time a user taps "Contact to Order" for a blouse.
// Top 30 blouses by contactClicks (with at least 1 click) are
// automatically shown as BESTSELLER in the storefront.
export async function incrementClickCount(id) {
  try {
    await updateDoc(doc(db, COL, id), { contactClicks: increment(1) });
  } catch {
    // ignore — non-critical
  }
}
