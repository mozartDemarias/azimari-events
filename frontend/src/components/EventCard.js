/**
 * Card de exibição de um evento automotivo.
 * Espera um objeto `event` no formato salvo pelo scraper Python na
 * coleção `car_events` do Firestore:
 *   { event_name, date, time, location, is_formal }
 */
export default function EventCard({ event }) {
  const { event_name, date, time, location, is_formal } = event;

  return (
    <article className="group bg-asphalt-800 border border-asphalt-700 rounded-2xl p-5 flex flex-col gap-3 hover:border-signal-500/60 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-lg leading-tight text-white">
          {event_name || "Evento sem título"}
        </h3>
        {is_formal !== undefined && (
          <span
            className={`text-[10px] uppercase tracking-wide px-2 py-1 rounded-full shrink-0 ${
              is_formal
                ? "bg-rev-500/15 text-rev-500"
                : "bg-signal-500/15 text-signal-400"
            }`}
          >
            {is_formal ? "Formal" : "Encontro"}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 text-sm text-white/70">
        <div className="flex items-center gap-2">
          <span className="text-signal-500">▸</span>
          <span>{date || "Data a confirmar"}</span>
          {time && <span className="text-white/40">• {time}</span>}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-signal-500">▸</span>
          <span>{location || "Local a confirmar"}</span>
        </div>
      </div>
    </article>
  );
}
