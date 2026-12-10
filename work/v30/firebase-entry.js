import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { initializeFirestore, memoryLocalCache, doc, getDocFromServer, setDoc, runTransaction, onSnapshot } from "firebase/firestore";

// Only Google's official client SDK. No Analytics, Storage, Functions or Admin SDK.
export function create(config) {
  const app = initializeApp(config, "learnnovas-cloud");
  const auth = getAuth(app);
  const db = initializeFirestore(app, { localCache: memoryLocalCache() });
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const reference = (uid, collection, id) => doc(db, "learnnovasUsers", uid, collection, id);
  function guard(uid, identity = auth.currentUser) {
    if (!identity || identity.uid !== uid || auth.currentUser !== identity) throw Error("Das angemeldete Konto wurde gewechselt.");
    return identity;
  }
  async function read(uid, collection, id) {
    const identity = guard(uid);
    const result = await getDocFromServer(reference(uid, collection, id));
    guard(uid, identity);
    return result.exists() ? result.data() : null;
  }
  async function immutable(uid, collection, id, data) {
    const identity = guard(uid);
    await setDoc(reference(uid, collection, id), data);
    guard(uid, identity);
  }
  return {
    login: () => signInWithPopup(auth, provider), logout: () => signOut(auth),
    observe: callback => onAuthStateChanged(auth, user => callback(user ? { uid: user.uid, name: user.displayName || "Google-Konto", email: user.email || "" } : null)),
    head: uid => read(uid, "state", "current"),
    revision: (uid, id) => read(uid, "revisions", id),
    chunk: (uid, id) => read(uid, "chunks", id),
    putChunk: (uid, id, data) => immutable(uid, "chunks", id, data),
    putRevision: (uid, id, data) => immutable(uid, "revisions", id, data),
    watch(uid, callback, failure) {
      const identity = guard(uid);
      return onSnapshot(reference(uid, "state", "current"), snapshot => {
        if (auth.currentUser === identity) callback(snapshot.exists() ? snapshot.data() : null);
      }, failure);
    },
    async publish(uid, previous, revision) {
      const identity = guard(uid), target = reference(uid, "state", "current");
      try {
        await runTransaction(db, async transaction => {
          guard(uid, identity);
          const current = await transaction.get(target), data = current.exists() ? current.data() : null;
          guard(uid, identity);
          if (JSON.stringify(data) !== JSON.stringify(previous)) {
            // Compare explicit fields, since Firestore field ordering is not significant.
            if (!data || !previous || data.revision !== previous.revision || data.sequence !== previous.sequence) throw Error("cloud/conflict");
          }
          transaction.set(target, { version: 1, revision, previousRevision: data ? data.revision : null, sequence: data ? data.sequence + 1 : 1 });
        });
      } catch (error) {
        guard(uid, identity);
        if (error?.code !== "permission-denied") throw error;
        // Firestore can evaluate the update rule against a newer head before retrying a transaction.
        let latest;
        try { latest = await read(uid, "state", "current"); }
        catch (_) { guard(uid, identity); throw error; }
        guard(uid, identity);
        if (latest && (!previous || latest.sequence > previous.sequence)) throw Error("cloud/conflict");
        throw error;
      }
      guard(uid, identity);
      return { version: 1, revision, previousRevision: previous ? previous.revision : null, sequence: previous ? previous.sequence + 1 : 1 };
    }
  };
}
