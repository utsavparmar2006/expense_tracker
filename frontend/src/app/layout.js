import "./globals.css";
import { AuthProvider } from "../context/AuthContext.js";

export const metadata = {
  title: "Norvan ERP | Enterprise Gateway",
  description: "Enterprise-grade business solutions and operations tracking system.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <style dangerouslySetInnerHTML={{
          __html: `
          .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
          }
          .glass-card {
            background: rgba(17, 17, 42, 0.7);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(30, 30, 63, 0.5);
          }
          .illustration-glow {
            background: radial-gradient(circle at 50% 50%, rgba(192, 193, 255, 0.08) 0%, transparent 70%);
          }
        `}} />
      </head>
      <body className="bg-surface text-on-surface min-h-screen flex flex-col antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
