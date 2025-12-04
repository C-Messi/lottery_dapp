import { useTranslation } from "react-i18next";

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === "zh" ? "en" : "zh";
    i18n.changeLanguage(newLang);
  };

  return (
    <button 
      className="px-2.5 py-1.5 bg-slate-200/80 hover:bg-slate-300 rounded-lg text-slate-700 text-sm font-semibold transition-all duration-200 active:scale-95"
      onClick={toggleLanguage} 
      title={i18n.language === "zh" ? "Switch to English" : "切换到中文"}
    >
      {i18n.language === "zh" ? "EN" : "中"}
    </button>
  );
};
