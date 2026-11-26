/**
 * Tourne avant le premier paint pour poser la classe `.dark` depuis la
 * préférence enregistrée, sinon depuis le réglage du système, ce qui évite un
 * flash du mauvais thème.
 *
 * Sans préférence enregistrée, le réglage de l'appareil gagne. La bascule
 * écrit dans `localStorage`, et ce choix l'emporte ensuite définitivement sur
 * ce navigateur.
 */
export function ThemeScript() {
  const script = `(function(){try{var s=localStorage.getItem('theme');var dark=s?s==='dark':window.matchMedia('(prefers-color-scheme:dark)').matches;document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
