"use client";

import { useState } from "react";
import SearchBar from "@/components/SearchBar";
import EventCard from "@/components/EventCard";
import { useCarEvents } from "@/hooks/useCarEvents";

export default function HomePage() {
  const [region, setRegion] = useState("");
  const { events, loading, error } = useCarEvents(region);

  return (
    <main className="min-h-screen flex flex-col">
      <header className="pt-16 pb-10 px-6 flex flex-col items-center gap-6 text-center">
        <h1 className="font-display text-4xl md:text-5xl">
          Azimari <span className="text-signal-500">Eventos</span>
        </h1>
        <p className="text-white/60 max-w-md">
          Encontros, exposições e trackdays automotivos perto de você.
        </p>
        <SearchBar value={region} onChange={setRegion} />
      </header>

      <section className="flex-1 px-6 pb-16 max-w-6xl w-full mx-auto">
        {loading && (
          <p className="text-center text-white/40 mt-10">
            Carregando eventos...
          </p>
        )}

        {error && (
          <p className="text-center text-signal-400 mt-10">
            Não foi possível carregar os eventos agora. Tente novamente em breve.
          </p>
        )}

        {!loading && !error && events.length === 0 && (
          <p className="text-center text-white/40 mt-10">
            Nenhum evento encontrado{region ? ` para "${region}"` : ""}.
          </p>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
