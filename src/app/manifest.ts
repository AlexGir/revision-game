import type { MetadataRoute } from 'next';

/**
 * Manifeste d'installation.
 *
 * L'application est faite de sessions de quelques minutes, prises au
 * téléphone : installée sur l'écran d'accueil, elle s'ouvre en plein écran,
 * sans barre d'adresse, et une session de dix questions tient enfin dans un
 * écran sans défilement parasite.
 *
 * `theme_color` ne peut pas suivre le thème choisi par l'utilisateur, qui vit
 * dans `localStorage` : c'est une valeur figée, lue au moment de
 * l'installation. On prend donc le fond clair, et la couleur de l'habillage
 * du navigateur, elle, suit bien les deux thèmes via l'export `viewport` du
 * layout.
 *
 * Pas de service worker, délibérément : l'application n'a aucune ambition
 * hors ligne pour l'instant, et un worker mal réglé sur un site redéployé à
 * chaque push sert des fichiers périmés. À ajouter le jour où réviser dans le
 * métro devient un besoin, pas avant.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Révisions quotidiennes',
    short_name: 'Révisions',
    description: 'Sessions de révision courtes et interactives, sur tous les sujets.',
    lang: 'fr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f4f3f7',
    theme_color: '#f4f3f7',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      // Android recadre l'icône selon le lanceur : le glyphe est dessiné dans
      // les 80 % centraux pour survivre au masque (voir scripts/capture-icons.mts).
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
