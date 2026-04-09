import './globals.css';
import { Sidebar } from '../components/sidebar';

export const metadata = {
  title: 'WA CRM MVP',
  description: 'CRM modular sobre WhatsApp Web para ventas y citas',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1">
            <div className="mx-auto max-w-7xl p-6 lg:p-10">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
