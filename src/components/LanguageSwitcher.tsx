import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'te' : 'en';
    i18n.changeLanguage(nextLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="text-sm font-medium text-gray-400 hover:text-white transition-colors duration-300"
      title="Switch Language"
    >
      {i18n.language === 'en' ? 'తెలుగు' : 'English'}
    </button>
  );
}