import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getMessaging,
  getToken,
  onMessage
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging.js";

// FIREBASE BEÁLLÍTÁSOK
const firebaseConfig = {
  apiKey: "AIzaSyA92juG_RYS36AZYM9NVoLmlGsDoaIPVx0",
  authDomain: "easy-feladatkezelo.firebaseapp.com",
  projectId: "easy-feladatkezelo",
  storageBucket: "easy-feladatkezelo.firebasestorage.app",
  messagingSenderId: "1083951304432",
  appId: "1:1083951304432:web:aeb8ad3ab1c4c842423c35"
};

// TODO: Cseréld le a saját Web Push VAPID kulcsodra és backend endpointodra
const VAPID_KEY = "IDE_JON_A_WEB_PUSH_VAPID_KULCSOD";
const TOKEN_ENDPOINT = "/api/notifications/register-token";

// FIREBASE INDÍTÁSA
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const messaging = getMessaging(app);
const provider = new GoogleAuthProvider();

// DOM ELEMEK
const belepesBtn = document.getElementById("belepesBtn");
const kijelentkezesBtn = document.getElementById("kijelentkezesBtn");
const felhasznaloNev = document.getElementById("felhasznaloNev");
const teendoLista = document.getElementById("teendoLista");
const teendoLista2 = document.getElementById("teendoLista2");
const ujTeendoBtn = document.getElementById("ujTeendoBtn");
const ujTeendoBtn2 = document.getElementById("ujTeendoBtn2");
const ertesitesSav = document.getElementById("ertesitesSav");

let leiratkozasSajat = null;
let leiratkozasKozos = null;
const ismertKozosIds = new Set();
let kozosElsotoltesKesz = false;

function mutassErtesitest(szoveg) {
  if (!ertesitesSav) return;
  ertesitesSav.textContent = szoveg;
  ertesitesSav.hidden = false;
}

async function engedelyezzEsMentsToken(user) {
  if (!user || !("Notification" in window)) return;

  const engedely = await Notification.requestPermission();
  if (engedely !== "granted") return;

  try {
    const reg = await navigator.serviceWorker.ready;
    const token = await getToken(messaging, {
      serviceWorkerRegistration: reg,
      vapidKey: VAPID_KEY
    });

    if (!token) return;

    await fetch(TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: user.uid, token })
    });
  } catch (err) {
    console.warn("FCM token mentése sikertelen:", err);
  }
}

onMessage(messaging, (payload) => {
  const currentUid = auth.currentUser?.uid;
  if (payload.data?.authorUid && payload.data.authorUid === currentUid) return;
  mutassErtesitest(payload.notification?.body || "Új közös teendő érkezett.");
});

belepesBtn?.addEventListener("click", async () => {
  await signInWithPopup(auth, provider);
});

kijelentkezesBtn?.addEventListener("click", async () => {
  await signOut(auth);
});

function renderLista(ulElem, snapshot, sajatLista, currentUid) {
  if (!ulElem) return;
  ulElem.innerHTML = "";

  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const li = document.createElement("li");
    li.textContent = data.szoveg || data.title || "(névtelen teendő)";

    const torlesGomb = document.createElement("button");
    torlesGomb.textContent = "Törlés";
    torlesGomb.className = "torlesGomb";
    torlesGomb.type = "button";
    torlesGomb.addEventListener("click", async () => {
      const colName = sajatLista ? "sajatTeendok" : "kozosTeendok";
      await deleteDoc(doc(db, colName, docSnap.id));
    });

    li.appendChild(torlesGomb);
    ulElem.appendChild(li);
  });

  if (!sajatLista) {
    const changes = snapshot.docChanges();
    if (!kozosElsotoltesKesz) {
      snapshot.docs.forEach((d) => ismertKozosIds.add(d.id));
      kozosElsotoltesKesz = true;
      return;
    }

    for (const change of changes) {
      if (change.type !== "added") continue;
      if (ismertKozosIds.has(change.doc.id)) continue;
      ismertKozosIds.add(change.doc.id);

      const data = change.doc.data();
      const szerzoUid = data.createdBy || data.authorUid;
      if (szerzoUid && currentUid && szerzoUid === currentUid) continue;

      const szoveg = data.szoveg || data.title || "Új közös feladat";
      mutassErtesitest(`Új közös teendő: ${szoveg}`);
    }
  }
}

ujTeendoBtn?.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return;
  const szoveg = prompt("Új saját teendő:");
  if (!szoveg?.trim()) return;

  await addDoc(collection(db, "sajatTeendok"), {
    szoveg: szoveg.trim(),
    uid: user.uid,
    createdBy: user.uid,
    createdAt: serverTimestamp()
  });
});

ujTeendoBtn2?.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return;
  const szoveg = prompt("Új közös teendő:");
  if (!szoveg?.trim()) return;

  await addDoc(collection(db, "kozosTeendok"), {
    szoveg: szoveg.trim(),
    createdBy: user.uid,
    createdAt: serverTimestamp()
  });
});

onAuthStateChanged(auth, (user) => {
  leiratkozasSajat?.();
  leiratkozasKozos?.();
  ismertKozosIds.clear();
  kozosElsotoltesKesz = false;

  if (!user) {
    if (felhasznaloNev) felhasznaloNev.textContent = "";
    if (teendoLista) teendoLista.innerHTML = "";
    if (teendoLista2) teendoLista2.innerHTML = "";
    return;
  }

  if (felhasznaloNev) {
    felhasznaloNev.textContent = `Bejelentkezve: ${user.displayName || user.email}`;
  }

  engedelyezzEsMentsToken(user);

  const sajatQuery = query(collection(db, "sajatTeendok"), where("uid", "==", user.uid));
  leiratkozasSajat = onSnapshot(sajatQuery, (snap) => {
    renderLista(teendoLista, snap, true, user.uid);
  });

  const kozosQuery = collection(db, "kozosTeendok");
  leiratkozasKozos = onSnapshot(kozosQuery, (snap) => {
    renderLista(teendoLista2, snap, false, user.uid);
  });
});