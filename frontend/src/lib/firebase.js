// Configuração central do Firebase (client-side) para o AZIMARI Eventos.
// As credenciais vêm de variáveis de ambiente NEXT_PUBLIC_* (ver .env.local.example).
//
// >>> INSIRA SUAS CHAVES: crie um arquivo ".env.local" na pasta /frontend
//     copiando o ".env.local.example" e preenchendo com os dados do SEU
//     projeto no Console do Firebase (Configurações do projeto > Web App).

import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Evita reinicializar o app no hot-reload do Next.js (Fast Refresh)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export default app;
