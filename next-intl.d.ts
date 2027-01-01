import type { Locale } from "./src/i18n/config";
import type messages from "./messages/en.json";

// O inglês define as chaves: t("chave-que-não-existe") vira erro no type-check
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
