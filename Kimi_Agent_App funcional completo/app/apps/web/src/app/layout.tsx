import type { Metadata, Viewport } from "next";
import { I18nProvider } from "@/components/I18nProvider";
import { getLocale } from "@/lib/locale";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MyDocSecure — Gestão documental segura",
    template: "%s · MyDocSecure",
  },
  description:
    "Plataforma multi-empresa para solicitar, receber e revisar documentos de clientes com segurança — sem WhatsApp, sem e-mail, sem fricção.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1d4ed8",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body>
        <I18nProvider locale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
