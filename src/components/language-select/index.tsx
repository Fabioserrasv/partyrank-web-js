'use client'
import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Languages } from "lucide-react";
import toast from "react-hot-toast";
import { handleChangeLocale } from "@/handlers/locale.handlers";
import { localeNames, locales, type Locale } from "@/i18n/config";
import './language-select.scss';

/*
  Usa botões em vez de <select>: a lista nativa abre fora da página em alguns
  navegadores (Firefox e derivados) e não funciona bem dentro do menu do usuário
*/
export function LanguageSelect() {
  const locale = useLocale();
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function onMouseDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false);
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  function onSelect(newLocale: Locale) {
    setIsOpen(false);
    if (newLocale === locale) return;

    startTransition(async () => {
      try {
        await handleChangeLocale(newLocale);
      } catch (error) {
        toast.error(t("common.somethingWentWrong"));
      }
    });
  }

  return (
    <div className="language-select" ref={containerRef}>
      <button
        type="button"
        className="language-option"
        aria-label={`${t("nav.language")}: ${localeNames[locale]}`}
        aria-expanded={isOpen}
        disabled={isPending}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Languages className="icon" aria-hidden />
        <span>{localeNames[locale]}</span>
        <ChevronDown className={`arrow ${isOpen ? 'open' : ''}`} size={16} aria-hidden />
      </button>

      {isOpen && (
        <ul>
          {locales.map(option => (
            <li key={option}>
              <button
                type="button"
                className="language-option"
                lang={option}
                aria-current={option === locale}
                onClick={() => onSelect(option)}
              >
                <span>{localeNames[option]}</span>
                {option === locale && <Check size={16} aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
