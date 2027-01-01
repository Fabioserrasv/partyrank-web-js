import { useTranslations, type Messages } from "next-intl";

export type ValidationKey = keyof Messages["validation"];

// Os esquemas zod guardam a chave da mensagem; o type-check acusa uma chave que não existe
export function validationKey(key: ValidationKey) {
  return key;
}

/*
  Traduz a mensagem de erro de um campo. O "*" é só a marca de campo obrigatório
  e uma mensagem padrão do zod, que viria em inglês, vira "valor inválido"
*/
export function useValidationMessage() {
  const t = useTranslations("validation");

  return (message?: string) => {
    if (!message || message === "*") return message;

    return t.has(message as ValidationKey) ? t(message as ValidationKey) : t("invalid");
  };
}
