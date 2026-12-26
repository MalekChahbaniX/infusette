import { getFeatures } from "@lib/data/features"
import { I18nProvider } from "@lib/i18n/client"
import { getI18n } from "@lib/i18n/server"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Montserrat, Tajawal } from "next/font/google"
import "styles/globals.css"

// Brand fonts: Montserrat (guidelines) + Tajawal for Arabic text
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
})

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
})

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return {
    metadataBase: new URL(getBaseURL()),
    title: { default: t.meta.title, template: "%s | Infusette" },
    description: t.meta.description,
  }
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const [{ lang, dir }, features] = await Promise.all([getI18n(), getFeatures()])

  return (
    <html
      lang={lang}
      dir={dir}
      data-mode="light"
      className={`${montserrat.variable} ${tajawal.variable}`}
    >
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body
        className={`${lang === "ar" ? "font-arabic" : "font-sans"} text-nuit bg-creme antialiased`}
      >
        <I18nProvider lang={lang} features={features}>
          <main className="relative">{props.children}</main>
        </I18nProvider>
      </body>
    </html>
  )
}
