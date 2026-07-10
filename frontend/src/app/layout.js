import "./globals.css";

export const metadata = {
  title: "Azimari Eventos | Encontre eventos automotivos perto de você",
  description:
    "Agregador de eventos automotivos: encontros, exposições e trackdays organizados por região.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="font-body bg-asphalt-950 text-white min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
