import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getDictionary } from "@/i18n/get-dictionary";
import { hasLocale } from "@/i18n/locales";
import {
  Brand,
  Content,
  Description,
  Hint,
  Page,
  Panel,
  Showcase,
  Slogan,
  Stage,
  Title,
  Video,
} from "./login.styles";

export async function generateMetadata({ params }: PageProps<"/[lang]/login">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { auth } = await getDictionary(lang);
  return { title: auth.title };
}

/** Static page: the proxy already sends signed-in users to the dashboard. */
export default async function LoginPage({ params }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <Page>
      <Showcase>
        <Stage>
          <Brand>{dictionary.brand.name}</Brand>
          <Video src="/video/login-movie.mp4" />
          <Slogan>{dictionary.brand.slogan}</Slogan>
        </Stage>
      </Showcase>

      <Panel>
        <Content>
          <Title>{dictionary.auth.title}</Title>
          <Description>{dictionary.auth.description}</Description>
          <LoginForm locale={lang} labels={dictionary.auth} />
          <Hint>{dictionary.auth.demoHint}</Hint>
        </Content>
      </Panel>
    </Page>
  );
}
