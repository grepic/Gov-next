'use client';

import { useState } from 'react';

declare global {
  interface Window {
    govTranslateInit?: () => void;
    google?: { translate: { TranslateElement: new (opts: Record<string, string>, id: string) => unknown } };
  }
}

/** Loads Google Translate only after the visitor presses the button (no third-party script before that). */
export function TranslateButton({ languages, pageLanguage, label, note }: { languages: string; pageLanguage: string; label: string; note: string }) {
  const [loaded, setLoaded] = useState(false);
  const load = () => {
    if (loaded) return;
    setLoaded(true);
    window.govTranslateInit = () => {
      if (window.google) new window.google.translate.TranslateElement({ pageLanguage, includedLanguages: languages }, 'gov-translate-widget');
    };
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=govTranslateInit';
    document.head.appendChild(s);
  };
  return (
    <div className="gov-translate">
      {!loaded && <button type="button" className="gov-translate-button" onClick={load}>{label}</button>}
      <div id="gov-translate-widget" />
      {loaded && <p className="gov-translate-note">{note}</p>}
    </div>
  );
}
