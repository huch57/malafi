"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const PreferencesContext = createContext(null);
export function PreferencesProvider({ children }) {
  const [language, setLanguage] = useState("ar");
  const [theme, setTheme] = useState("dark");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem("malafi_lang");
      const savedTheme = localStorage.getItem("malafi_theme");
      if (savedLanguage === "en" || savedLanguage === "ar") setLanguage(savedLanguage);
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
    } finally { setReady(true); }
  }, []);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.classList.toggle("light", theme === "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("malafi_lang", language);
    localStorage.setItem("malafi_theme", theme);
  }, [language, theme, ready]);
  const value = useMemo(() => ({ language, theme, ready, setLanguage, setTheme, toggleLanguage: () => setLanguage((v) => v === "ar" ? "en" : "ar"), toggleTheme: () => setTheme((v) => v === "dark" ? "light" : "dark") }), [language, theme, ready]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used within PreferencesProvider");
  return value;
}
