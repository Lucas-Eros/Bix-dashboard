import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n/get-dictionary";
import { hasLocale, LOCALES } from "@/i18n/locales";
import { StyleProvider } from "@/styles/style-provider";

/** Brand fonts: Raflecya for the Dogfolio title and Bulldog for the slogan. */
const titleFont = localFont({
  src: "../../fonts/Raflecya.ttf",
  variable: "--font-brand-title",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const formFont = localFont({
  src: "../../fonts/FjallaOne.ttf",
  variable: "--font-form",
  weight: "400",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const sloganFont = localFont({
  src: "../../fonts/Bulldog.ttf",
  variable: "--font-brand-slogan",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const dictionary = await getDictionary(lang);
  return {
    title: { default: dictionary.metadata.title, template: `%s · ${dictionary.metadata.title}` },
    description: dictionary.metadata.description,
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${titleFont.variable} ${sloganFont.variable} ${formFont.variable}`}
    >
      <body>
        <StyleProvider>{children}</StyleProvider>
      </body>
    </html>
  );
}
