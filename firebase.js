import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

import {
    getAuth,
    signInAnonymously,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

// CONFIGURACIÓN DE FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyChL7qJbs2eKPI_HecQBNI8EmmFwH47JQk",
    authDomain: "inventario-919.firebaseapp.com",
    projectId: "inventario-919",
    storageBucket: "inventario-919.firebasestorage.app",
    messagingSenderId: "303507222084",
    appId: "1:303507222084:web:dc480d7b46e347f5a41611",
    measurementId: "G-RV480GBZBJ"
};

// INICIAR FIREBASE
const app = initializeApp(firebaseConfig);

// CONECTAR SERVICIOS
export const db = getFirestore(app);
export const auth = getAuth(app);

// EXPORTAR FUNCIONES
export {
    signInAnonymously,
    onAuthStateChanged,
    signOut,
    collection,
    addDoc,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
};