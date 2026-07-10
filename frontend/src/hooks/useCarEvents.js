"use client";

import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/**
 * Hook responsável por buscar eventos futuros da coleção `car_events`.
 *
 * Estratégia:
 * - No Firestore, filtramos apenas por `date >= hoje` e ordenamos por `date` ascendente.
 *   Isso exige que o campo `date` seja salvo em formato ordenável (recomendado: string "YYYY-MM-DD"
 *   ou um Timestamp do Firestore — ajuste o `formatToday()` abaixo se usar Timestamp).
 * - O filtro por região (texto livre digitado pelo usuário) é feito no cliente,
 *   pois o Firestore não suporta busca "contains" nativa em texto.
 *   Para escala maior, considere Algolia/Typesense ou um campo `location_lowercase`
 *   com índice composto.
 *
 * @param {string} regionQuery - texto digitado na busca por região
 */
export function useCarEvents(regionQuery = "") {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);

    const today = formatToday();

    const eventsRef = collection(db, "car_events");
    const eventsQuery = query(
      eventsRef,
      where("date", ">=", today),
      orderBy("date", "asc")
    );

    // onSnapshot mantém a lista em tempo real (atualiza sozinha quando o
    // scraper Python inserir novos eventos no Firestore).
    const unsubscribe = onSnapshot(
      eventsQuery,
      (snapshot) => {
        const raw = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setEvents(raw);
        setLoading(false);
      },
      (err) => {
        console.error("Erro ao buscar car_events:", err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Filtro client-side por região/local, aplicado sobre os eventos já ordenados por data.
  const filteredEvents = regionQuery
    ? events.filter((event) =>
        (event.location || "")
          .toLowerCase()
          .includes(regionQuery.toLowerCase())
      )
    : events;

  return { events: filteredEvents, loading, error };
}

function formatToday() {
  // Retorna "YYYY-MM-DD", compatível com datas salvas como string ordenável.
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
