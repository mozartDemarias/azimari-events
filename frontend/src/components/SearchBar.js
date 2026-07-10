"use client";

/**
 * Barra de busca por região.
 * Recebe o valor atual e um callback de mudança vindos da página (page.js),
 * mantendo o componente "controlado" e sem estado próprio.
 */
export default function SearchBar({ value, onChange }) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <label htmlFor="region-search" className="sr-only">
        Buscar eventos por região
      </label>
      <div className="flex items-center gap-3 bg-asphalt-800 border border-asphalt-700 rounded-full px-5 py-3 shadow-lg focus-within:border-signal-500 transition-colors">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 text-asphalt-700/0 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" className="stroke-signal-500" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" className="stroke-signal-500" />
        </svg>
        <input
          id="region-search"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Buscar por cidade, bairro ou região (ex: Recife)"
          className="w-full bg-transparent outline-none text-sm md:text-base placeholder:text-white/40"
        />
      </div>
    </div>
  );
}
