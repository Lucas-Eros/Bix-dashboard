import Link from "next/link";
import { getCurrentLocale } from "@/i18n/current-locale";
import { getDictionary } from "@/i18n/get-dictionary";
import { withLocale } from "@/i18n/localized-path";
import { NotFoundMain } from "./not-found.styles";

export default async function NotFound() {
  const locale = await getCurrentLocale();
  const { common } = await getDictionary(locale);

  return (
    <NotFoundMain>
      <h1>{common.notFoundTitle}</h1>
      <p>{common.notFoundDescription}</p>
      <Link href={withLocale(locale, "/")}>{common.backHome}</Link>
    </NotFoundMain>
  );
}
