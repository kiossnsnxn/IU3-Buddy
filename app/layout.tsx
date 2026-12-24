import type { Metadata } from "next";
import "./globals.css";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://iu3.bmstu.ru"),
  title: {
    default:
      "Кафедра ИУ3 «Информационные системы и телекоммуникации» — МГТУ им. Н.Э. Баумана",
    template: "%s — Кафедра ИУ3 МГТУ им. Баумана",
  },
  description:
    "Кафедра ИУ3 «Информационные системы и телекоммуникации» МГТУ им. Н.Э. Баумана: бакалавриат, магистратура, преподавательский состав, лаборатории и направления подготовки.",
  keywords: [
    "ИУ3",
    "МГТУ им. Баумана",
    "Бауманка",
    "Информационные системы и телекоммуникации",
    "кафедра",
    "бакалавриат",
    "магистратура",
  ],
  openGraph: {
    title: "Кафедра ИУ3 — МГТУ им. Н.Э. Баумана",
    description:
      "Информационные системы и телекоммуникации. Бакалавриат, магистратура, наука и лаборатории.",
    locale: "ru_RU",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
