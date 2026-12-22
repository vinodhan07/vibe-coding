import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  serverTimestamp,
  setDoc,
  type Firestore,
} from "firebase/firestore";

export interface FirebaseConfigStatus {
  configured: boolean;
  mode: "firebase" | "none";
}

export type FirebaseFetchResult =
  | { configured: false; mode: "none" }
  | { configured: true; mode: "firebase"; items: Record<string, unknown> };

export type FirebaseWriteResult =
  | { configured: false; mode: "none" }
  | { configured: true; mode: "firebase"; ok: true };

function readConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

  if (!apiKey || !projectId || !appId) return null;

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
}

export function getFirebaseConfigStatus(): FirebaseConfigStatus {
  return readConfig() ? { configured: true, mode: "firebase" } : { configured: false, mode: "none" };
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseDb(): Firestore | null {
  const cfg = readConfig();
  if (!cfg) return null;
  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
  }
  if (!cachedDb) {
    cachedDb = getFirestore(cachedApp);
  }
  return cachedDb;
}

export async function fetchPlannerState(
  userId: string,
  key?: string,
): Promise<FirebaseFetchResult> {
  const db = getFirebaseDb();
  if (!db) return { configured: false, mode: "none" };

  if (key) {
    const snap = await getDoc(doc(db, "users", userId, "planner_state", key));
    return {
      configured: true,
      mode: "firebase",
      items: snap.exists() ? { [key]: snap.data().payload } : {},
    };
  }

  const colSnap = await getDocs(collection(db, "users", userId, "planner_state"));
  const items: Record<string, unknown> = {};
  colSnap.forEach((d) => {
    items[d.id] = d.data().payload;
  });

  return { configured: true, mode: "firebase", items };
}

export async function upsertPlannerState(
  userId: string,
  key: string,
  data: unknown,
): Promise<FirebaseWriteResult> {
  const db = getFirebaseDb();
  if (!db) return { configured: false, mode: "none" };

  await setDoc(
    doc(db, "users", userId, "planner_state", key),
    {
      payload: data,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  return { configured: true, mode: "firebase", ok: true };
}

export async function clearPlannerState(userId: string): Promise<FirebaseWriteResult> {
  const db = getFirebaseDb();
  if (!db) return { configured: false, mode: "none" };

  const colSnap = await getDocs(collection(db, "users", userId, "planner_state"));
  await Promise.all(colSnap.docs.map((d) => deleteDoc(d.ref)));

  return { configured: true, mode: "firebase", ok: true };
}
