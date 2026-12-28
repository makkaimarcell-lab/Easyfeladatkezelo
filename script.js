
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


// ==========================================
// 1. FIREBASE
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyA92juG_RYS36AZYM9NVoLmlGsDoaIPVx0",
    authDomain: "easy-feladatkezelo.firebaseapp.com",
    projectId: "easy-feladatkezelo",
    storageBucket: "easy-feladatkezelo.firebasestorage.app",
    messagingSenderId: "1083951304432",
    appId: "1:1083951304432:web:aeb8ad3ab1c4c842423c35"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();


// ==========================================
// 2. HTML ELEMEK
// ==========================================

const belepesBtn = document.getElementById("belepesBtn");
const kijelentkezesBtn = document.getElementById("kijelentkezesBtn");
const felhasznaloNev = document.getElementById("felhasznaloNev");

const teendoLista = document.getElementById("teendoLista");
const teendoLista2 = document.getElementById("teendoLista2");

const ujTeendoBtn = document.getElementById("ujTeendoBtn");
const ujTeendoBtn2 = document.getElementById("ujTeendoBtn2");

const nyelvValaszto = document.getElementById("nyelvValaszto");

const ertesitesEngedelyezesBtn =
    document.getElementById("ertesitesEngedelyezesBtn");

const ertesitesAllapot =
    document.getElementById("ertesitesAllapot");


// ==========================================
// 3. NYELVEK
// ==========================================

const translations = {
    hu: {
        account: "Fiók",
        notLoggedIn: "Nincs bejelentkezve",
        login: "Bejelentkezés Google-fiókkal",
        logout: "Kijelentkezés",
        ownTasks: "Saját feladatok",
        sharedTasks: "Közös feladatok",
        addOwn: "+ Új saját feladat",
        addShared: "+ Új közös feladat",
        notifications: "Értesítések",
        enableNotifications: "Értesítések engedélyezése",
        notificationEnabled: "Értesítések engedélyezve.",
        notificationDenied: "Az értesítések le vannak tiltva.",
        notificationDefault: "Értesítések nincsenek engedélyezve.",
        notificationUnsupported: "Ez a böngésző nem támogatja az értesítéseket.",
        empty: "Még nincs feladat.",
        noDeadline: "Nincs határidő",
        edit: "Szerkesztés",
        delete: "Törlés",
        taskName: "Add meg a feladat nevét:",
        chooseDeadline: "Szeretnél határidőt megadni?",
        deadlineTitle: "Határidő kiválasztása",
        date: "Dátum",
        time: "Időpont",
        save: "Mentés",
        cancel: "Mégse",
        selectDate: "Válassz dátumot és időpontot!",
        invalidName: "A feladat neve nem lehet üres!",
        deadlinePassed: "A határidő nem lehet a múltban!",
        confirmDelete: "Biztosan törlöd ezt a feladatot?",
        loginFirst: "Először jelentkezz be!",
        hourReminder: "Határidő egy óra múlva: ",
        fifteenReminder: "Határidő 15 perc múlva: ",
        testNotification: "Az értesítések sikeresen bekapcsolva!",
        permissionError: "Nem sikerült engedélyezni az értesítéseket."
    },

    en: {
        account: "Account",
        notLoggedIn: "Not signed in",
        login: "Sign in with Google",
        logout: "Sign out",
        ownTasks: "My tasks",
        sharedTasks: "Shared tasks",
        addOwn: "+ Add personal task",
        addShared: "+ Add shared task",
        notifications: "Notifications",
        enableNotifications: "Enable notifications",
        notificationEnabled: "Notifications enabled.",
        notificationDenied: "Notifications are blocked.",
        notificationDefault: "Notifications are not enabled.",
        notificationUnsupported: "This browser does not support notifications.",
        empty: "No tasks yet.",
        noDeadline: "No deadline",
        edit: "Edit",
        delete: "Delete",
        taskName: "Enter the task name:",
        chooseDeadline: "Would you like to set a deadline?",
        deadlineTitle: "Choose deadline",
        date: "Date",
        time: "Time",
        save: "Save",
        cancel: "Cancel",
        selectDate: "Choose a date and time!",
        invalidName: "The task name cannot be empty!",
        deadlinePassed: "The deadline cannot be in the past!",
        confirmDelete: "Are you sure you want to delete this task?",
        loginFirst: "Please sign in first!",
        hourReminder: "Deadline in one hour: ",
        fifteenReminder: "Deadline in 15 minutes: ",
        testNotification: "Notifications successfully enabled!",
        permissionError: "Could not enable notifications."
    },

    pl: {
        account: "Konto",
        notLoggedIn: "Nie zalogowano",
        login: "Zaloguj przez Google",
        logout: "Wyloguj",
        ownTasks: "Moje zadania",
        sharedTasks: "Wspólne zadania",
        addOwn: "+ Dodaj własne zadanie",
        addShared: "+ Dodaj wspólne zadanie",
        notifications: "Powiadomienia",
        enableNotifications: "Włącz powiadomienia",
        notificationEnabled: "Powiadomienia włączone.",
        notificationDenied: "Powiadomienia są zablokowane.",
        notificationDefault: "Powiadomienia nie są włączone.",
        notificationUnsupported: "Ta przeglądarka nie obsługuje powiadomień.",
        empty: "Brak zadań.",
        noDeadline: "Brak terminu",
        edit: "Edytuj",
        delete: "Usuń",
        taskName: "Wpisz nazwę zadania:",
        chooseDeadline: "Czy chcesz ustawić termin?",
        deadlineTitle: "Wybierz termin",
        date: "Data",
        time: "Godzina",
        save: "Zapisz",
        cancel: "Anuluj",
        selectDate: "Wybierz datę i godzinę!",
        invalidName: "Nazwa zadania nie może być pusta!",
        deadlinePassed: "Termin nie może być w przeszłości!",
        confirmDelete: "Czy na pewno chcesz usunąć to zadanie?",
        loginFirst: "Najpierw się zaloguj!",
        hourReminder: "Termin za godzinę: ",
        fifteenReminder: "Termin za 15 minut: ",
        testNotification: "Powiadomienia zostały włączone!",
        permissionError: "Nie udało się włączyć powiadomień."
    }
};

let currentLanguage = localStorage.getItem("taskLanguage") || "hu";

if (!translations[currentLanguage]) {
    currentLanguage = "hu";
}

function t(key) {
    return translations[currentLanguage][key];
}


// ==========================================
// 4. NYELV BEÁLLÍTÁSA
// ==========================================

function updateLanguage() {
    currentLanguage = nyelvValaszto.value;

    if (!translations[currentLanguage]) {
        currentLanguage = "hu";
        nyelvValaszto.value = "hu";
    }

    localStorage.setItem("taskLanguage", currentLanguage);

    document.getElementById("fiokCim").textContent = t("account");

    belepesBtn.textContent = t("login");
    kijelentkezesBtn.textContent = t("logout");

    document.querySelectorAll(".task-section h2")[0].textContent =
        t("ownTasks");

    document.querySelectorAll(".task-section h2")[1].textContent =
        t("sharedTasks");

    ujTeendoBtn.textContent = t("addOwn");
    ujTeendoBtn2.textContent = t("addShared");

    document.querySelector(".notification-card h2").textContent =
        t("notifications");

    ertesitesEngedelyezesBtn.textContent =
        t("enableNotifications");

    updateNotificationStatus();
    renderTasks();
}

nyelvValaszto.value = currentLanguage;
nyelvValaszto.addEventListener("change", updateLanguage);


// ==========================================
// 5. BEJELENTKEZÉS
// ==========================================

belepesBtn.addEventListener("click", async () => {
    try {
        await signInWithPopup(auth, provider);
    } catch (error) {
        console.error("Bejelentkezési hiba:", error);
        alert("Nem sikerült bejelentkezni: " + error.message);
    }
});


// ==========================================
// 6. KIJELENTKEZÉS
// ==========================================

kijelentkezesBtn.addEventListener("click", async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Kijelentkezési hiba:", error);
        alert("Nem sikerült kijelentkezni.");
    }
});


// ==========================================
// 7. FELADATOK ADATAI
// ==========================================

let ownTasks = [];
let sharedTasks = [];

let unsubscribeOwn = null;
let unsubscribeShared = null;


// ==========================================
// 8. FELADATLISTA MEGJELENÍTÉSE
// ==========================================

function renderTasks() {
    renderList(teendoLista, ownTasks, false);
    renderList(teendoLista2, sharedTasks, true);
}

function renderList(listElement, tasks, isShared) {
    listElement.innerHTML = "";

    if (tasks.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-message";
        empty.textContent = t("empty");
        listElement.appendChild(empty);
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        // Kipipálás
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.completed);

        const isOwner =
            auth.currentUser &&
            task.ownerUid === auth.currentUser.uid;

        checkbox.disabled = isShared && !isOwner;

        checkbox.addEventListener("change", () => {
            updateTask(task.id, isShared, {
                completed: checkbox.checked
            });
        });

        // Feladat szövege
        const info = document.createElement("div");
        info.className = "task-info";

        const taskText = document.createElement("div");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        const taskDate = document.createElement("div");
        taskDate.className = "task-date";

        if (task.dueAt) {
            taskDate.textContent = new Date(task.dueAt)
                .toLocaleString();
        } else {
            taskDate.textContent = t("noDeadline");
        }

        info.appendChild(taskText);
        info.appendChild(taskDate);

        if (isShared && task.ownerName) {
            const owner = document.createElement("div");
            owner.className = "task-owner";
            owner.textContent = task.ownerName;
            info.appendChild(owner);
        }

        li.appendChild(checkbox);
        li.appendChild(info);

        // Műveletek csak a létrehozónak
        if (isOwner) {
            const actions = document.createElement("div");
            actions.className = "task-actions";

            const editButton = document.createElement("button");
            editButton.className = "edit-btn";
            editButton.textContent = t("edit");

            editButton.addEventListener("click", () => {
                editTask(task, isShared);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = t("delete");

            deleteButton.addEventListener("click", () => {
                removeTask(task.id, isShared);
            });

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);

            li.appendChild(actions);
        }

        listElement.appendChild(li);
    });
}


// ==========================================
// 9. DÁTUM ÉS IDŐPONT
// ==========================================

function getLocalDateString() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function selectDeadline() {
    return new Promise(resolve => {
        const dialog = document.createElement("dialog");

        const form = document.createElement("form");
        form.method = "dialog";
        form.className = "deadline-form";

        const title = document.createElement("h2");
        title.textContent = t("deadlineTitle");

        const dateLabel = document.createElement("label");
        dateLabel.textContent = t("date");

        const dateInput = document.createElement("input");
        dateInput.type = "date";
        dateInput.required = true;
        dateInput.min = getLocalDateString();

        const timeLabel = document.createElement("label");
        timeLabel.textContent = t("time");

        const timeInput = document.createElement("input");
        timeInput.type = "time";
        timeInput.required = true;
        timeInput.value = "18:00";

        const buttons = document.createElement("div");
        buttons.className = "deadline-buttons";

        const saveButton = document.createElement("button");
        saveButton.type = "submit";
        saveButton.value = "save";
        saveButton.textContent = t("save");

        const cancelButton = document.createElement("button");
        cancelButton.type = "submit";
        cancelButton.value = "cancel";
        cancelButton.className = "secondary";
        cancelButton.textContent = t("cancel");

        buttons.appendChild(saveButton);
        buttons.appendChild(cancelButton);

        form.appendChild(title);
        form.appendChild(dateLabel);
        form.appendChild(dateInput);
        form.appendChild(timeLabel);
        form.appendChild(timeInput);
        form.appendChild(buttons);

        dialog.appendChild(form);
        document.body.appendChild(dialog);

        form.addEventListener("submit", event => {
            if (event.submitter?.value === "cancel") {
                return;
            }

            if (!dateInput.value || !timeInput.value) {
                event.preventDefault();
                alert(t("selectDate"));
                return;
            }

            const timestamp = new Date(
                `${dateInput.value}T${timeInput.value}`
            ).getTime();

            if (!Number.isFinite(timestamp) || timestamp <= Date.now()) {
                event.preventDefault();
                alert(t("deadlinePassed"));
            }
        });

        dialog.addEventListener("close", () => {
            if (dialog.returnValue === "save") {
                resolve(
                    new Date(
                        `${dateInput.value}T${timeInput.value}`
                    ).getTime()
                );
            } else {
                resolve(null);
            }

            dialog.remove();
        }, { once: true });

        dialog.showModal();
    });
}


// ==========================================
// 10. ÚJ FELADAT
// ==========================================

async function addTask(isShared) {
    if (!auth.currentUser) {
        alert(t("loginFirst"));
        return;
    }

    const taskName = prompt(t("taskName"));

    if (taskName === null) return;

    if (!taskName.trim()) {
        alert(t("invalidName"));
        return;
    }

    let dueAt = null;

    if (confirm(t("chooseDeadline"))) {
        dueAt = await selectDeadline();

        if (dueAt === null) {
            return;
        }
    }

    const collectionName = isShared
        ? "sharedTasks"
        : "privateTasks";

    try {
        await addDoc(collection(db, collectionName), {
            text: taskName.trim(),
            completed: false,
            ownerUid: auth.currentUser.uid,
            ownerName: auth.currentUser.displayName || "",
            createdAt: serverTimestamp(),
            dueAt: dueAt
        });
    } catch (error) {
        console.error("Mentési hiba:", error);
        alert("Nem sikerült elmenteni a feladatot: " + error.message);
    }
}

ujTeendoBtn.addEventListener("click", () => addTask(false));
ujTeendoBtn2.addEventListener("click", () => addTask(true));


// ==========================================
// 11. FELADAT SZERKESZTÉSE
// ==========================================

async function editTask(task, isShared) {
    if (!auth.currentUser) return;

    const newText = prompt(t("taskName"), task.text);

    if (newText === null) return;

    if (!newText.trim()) {
        alert(t("invalidName"));
        return;
    }

    try {
        await updateTask(task.id, isShared, {
            text: newText.trim()
        });
    } catch (error) {
        console.error("Szerkesztési hiba:", error);
        alert("Nem sikerült módosítani a feladatot.");
    }
}


// ==========================================
// 12. FELADAT TÖRLÉSE
// ==========================================

async function removeTask(id, isShared) {
    if (!confirm(t("confirmDelete"))) return;

    const collectionName = isShared
        ? "sharedTasks"
        : "privateTasks";

    try {
        await deleteDoc(doc(db, collectionName, id));
    } catch (error) {
        console.error("Törlési hiba:", error);
        alert("Nem sikerült törölni a feladatot.");
    }
}


// ==========================================
// 13. FIRESTORE FRISSÍTÉS
// ==========================================

async function updateTask(id, isShared, changes) {
    const collectionName = isShared
        ? "sharedTasks"
        : "privateTasks";

    try {
        await updateDoc(doc(db, collectionName, id), changes);
    } catch (error) {
        console.error("Frissítési hiba:", error);
        alert("Nem sikerült frissíteni a feladatot.");
    }
}


// ==========================================
// 14. FIRESTORE FIGYELÉS
// ==========================================

function startTaskListeners(user) {
    if (unsubscribeOwn) unsubscribeOwn();
    if (unsubscribeShared) unsubscribeShared();

    const ownQuery = query(
        collection(db, "privateTasks"),
        where("ownerUid", "==", user.uid)
    );

    unsubscribeOwn = onSnapshot(
        ownQuery,
        snapshot => {
            ownTasks = snapshot.docs.map(item => ({
                id: item.id,
                ...item.data()
            }));

            renderTasks();
        },
        error => {
            console.error("Saját feladatok hibája:", error);
        }
    );

    unsubscribeShared = onSnapshot(
        collection(db, "sharedTasks"),
        snapshot => {
            sharedTasks = snapshot.docs.map(item => ({
                id: item.id,
                ...item.data()
            }));

            renderTasks();
        },
        error => {
            console.error("Közös feladatok hibája:", error);
        }
    );
}


// ==========================================
// 15. ÉRTESÍTÉSEK
// ==========================================

function updateNotificationStatus() {
    if (!("Notification" in window)) {
        ertesitesAllapot.textContent = t("notificationUnsupported");
        return;
    }

    if (Notification.permission === "granted") {
        ertesitesAllapot.textContent = t("notificationEnabled");
    } else if (Notification.permission === "denied") {
        ertesitesAllapot.textContent = t("notificationDenied");
    } else {
        ertesitesAllapot.textContent = t("notificationDefault");
    }
}

ertesitesEngedelyezesBtn.addEventListener("click", async () => {
    if (!("Notification" in window)) {
        alert(t("notificationUnsupported"));
        return;
    }

    try {
        const permission = await Notification.requestPermission();

        updateNotificationStatus();

        if (permission === "granted") {
            new Notification("TaskManager", {
                body: t("testNotification")
            });
        }
    } catch (error) {
        console.error("Értesítési hiba:", error);
        alert(t("permissionError"));
    }
});


// ==========================================
// 16. HATÁRIDŐ-EMLÉKEZTETŐK
// ==========================================

const reminderStorageKey = "taskManagerSentReminders";

let sentReminders = new Set();

try {
    sentReminders = new Set(
        JSON.parse(localStorage.getItem(reminderStorageKey) || "[]")
    );
} catch (error) {
    console.error("Emlékeztetők betöltési hibája:", error);
}

function checkReminders() {
    if (
        !auth.currentUser ||
        !("Notification" in window) ||
        Notification.permission !== "granted"
    ) {
        return;
    }

    const allTasks = [...ownTasks, ...sharedTasks];
    const now = Date.now();

    allTasks.forEach(task => {
        if (!task.dueAt || task.completed) return;

        const remaining = Number(task.dueAt) - now;

        const reminders = [
            {
                time: 60 * 60 * 1000,
                key: "hour",
                message: "hourReminder"
            },
            {
                time: 15 * 60 * 1000,
                key: "fifteen",
                message: "fifteenReminder"
            }
        ];

        reminders.forEach(reminder => {
            const reminderId =
                `${auth.currentUser.uid}-${task.id}-${reminder.key}`;

            if (
                remaining <= reminder.time &&
                remaining > reminder.time - 30000 &&
                !sentReminders.has(reminderId)
            ) {
                new Notification("TaskManager", {
                    body: t(reminder.message) + task.text
                });

                sentReminders.add(reminderId);

                localStorage.setItem(
                    reminderStorageKey,
                    JSON.stringify([...sentReminders])
                );
            }
        });
    });
}

setInterval(checkReminders, 15000);


// ==========================================
// 17. BEJELENTKEZÉS ÁLLAPOTA
// ==========================================

onAuthStateChanged(auth, user => {
    if (user) {
        felhasznaloNev.textContent =
            user.displayName || user.email;

        belepesBtn.hidden = true;
        kijelentkezesBtn.hidden = false;

        startTaskListeners(user);
    } else {
        felhasznaloNev.textContent = t("notLoggedIn");

        belepesBtn.hidden = false;
        kijelentkezesBtn.hidden = true;

        if (unsubscribeOwn) {
            unsubscribeOwn();
            unsubscribeOwn = null;
        }

        if (unsubscribeShared) {
            unsubscribeShared();
            unsubscribeShared = null;
        }

        ownTasks = [];
        sharedTasks = [];

        renderTasks();
    }

    updateLanguage();
});


// ==========================================
// 18. INDULÁS
// ==========================================

updateNotificationStatus();
renderTasks();
