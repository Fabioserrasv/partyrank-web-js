import './footer.scss';
import { Code, Scale } from "lucide-react";
import { getTranslations } from "next-intl/server";

const authorUrl = "https://github.com/Fabioserrasv";
const repositoryUrl = `${authorUrl}/partyrank-web-js`;
const licenseUrl = `${repositoryUrl}/blob/main/LICENSE`;

export async function Footer() {
  const t = await getTranslations("footer");

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <span>
          {t.rich("madeBy", {
            author: () => <a href={authorUrl} target="_blank" rel="noopener noreferrer">Serra</a>
          })}
        </span>
        <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
          <Code size={16} aria-hidden />
          {t("repository")}
        </a>
        <a href={licenseUrl} target="_blank" rel="noopener noreferrer">
          <Scale size={16} aria-hidden />
          {t("license")}
        </a>
      </div>
      <small>{t("copyright")}</small>
      <small>{t("disclaimer")}</small>
    </footer>
  );
}
