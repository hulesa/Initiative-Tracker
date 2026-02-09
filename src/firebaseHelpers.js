import { doc, getDoc, setDoc } from "firebase/firestore"
import { db } from "./firebase"

/**
 * Načte itemy uživatele
 */
export async function loadUserItems(uid) {
  try {
    const ref = doc(db, "users", uid)
    const snap = await getDoc(ref)

    if (!snap.exists()) {
      await setDoc(ref, { items: [], snapshots: {} })
      return []
    }

    return snap.data().items || []
  } catch (err) {
    console.error("❌ loadUserItems error:", err)
    return []
  }
}

/**
 * Uloží itemy uživatele, zachová ostatní pole (např. snapshoty)
 */
export async function saveUserItems(uid, items) {
  try {
    const ref = doc(db, "users", uid)
    await setDoc(ref, { items }, { merge: true }) // ← merge: true zachová snapshoty
  } catch (err) {
    console.error("❌ saveUserItems error:", err)
  }
}

/**
 * Uloží snapshot
 */
export const saveSnapshot = async (uid, name, items) => {
  try {
    const userRef = doc(db, "users", uid)
    const snapshotId = crypto.randomUUID()
    await setDoc(
      userRef,
      {
        snapshots: {
          [snapshotId]: {
            name,
            date: Date.now(),
            items,
          },
        },
      },
      { merge: true }
    )
  } catch (err) {
    console.error("❌ saveSnapshot error:", err)
  }
}

/**
 * Načte všechny snapshoty uživatele
 */
export const loadSnapshots = async (uid) => {
  try {
    const userRef = doc(db, "users", uid)
    const docSnap = await getDoc(userRef)
    if (docSnap.exists() && docSnap.data().snapshots) {
      return docSnap.data().snapshots
    }
    return {}
  } catch (err) {
    console.error("❌ loadSnapshots error:", err)
    return {}
  }
}
