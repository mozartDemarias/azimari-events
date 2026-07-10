/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta inspirada em asfalto + luzes de painel automotivo
        asphalt: {
          950: "#0a0a0b",
          900: "#121214",
          800: "#1c1c1f",
          700: "#2a2a2e",
        },
        signal: {
          // laranja "farol de neblina" para CTAs e destaques
          500: "#ff5a1f",
          400: "#ff7a45",
        },
        rev: {
          // verde "conta-giros" para status/sucesso
          500: "#3ddc84",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
