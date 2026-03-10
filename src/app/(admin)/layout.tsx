import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Admin | DEALTA FITNESS",
  description: "Painel de Controle DEALTA FITNESS",
};

import { AdminProvider } from "../../components/admin/AdminContext";
import AdminShell from "../../components/admin/AdminShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <AdminProvider>
          <AdminShell>
            {children}
          </AdminShell>
        </AdminProvider>
      </body>
    </html>
  );
}
