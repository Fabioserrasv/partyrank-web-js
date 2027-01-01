import './footer.scss';
import { getTranslations } from "next-intl/server";

const authorUrl = "https://github.com/Fabioserrasv";
const repositoryUrl = `${authorUrl}/partyrank-web-js`;
const licenseUrl = `${repositoryUrl}/blob/main/LICENSE`;

export async function Footer() {
  const t = await getTranslations("footer");

  return (
    <footer className="site-footer">
      <span>
        {t.rich("madeBy", {
          author: () => <a href={authorUrl} target="_blank" rel="noopener noreferrer">Serra</a>
        })}
      </span>
      <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">{t("repository")}</a>
      <a href={licenseUrl} target="_blank" rel="noopener noreferrer">{t("license")}</a>
    </footer>
  );
}
