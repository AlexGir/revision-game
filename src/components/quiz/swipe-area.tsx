'use client';

import { useRef, useState, type PointerEvent, type ReactNode } from 'react';

/**
 * Zone glissable pour répondre vrai ou faux d'un geste.
 *
 * Écrit à la main avec les Pointer Events plutôt qu'avec une bibliothèque de
 * swipe : quarante lignes, une seule API, et elle couvre la souris, le tactile
 * et le stylet du même coup.
 *
 * Deux garde-fous :
 *
 * - `touch-action: pan-y` laisse passer le défilement vertical, sinon la page
 *   se bloquerait dès qu'on la fait défiler en touchant la carte.
 * - Le geste n'est reconnu comme horizontal que si `|dx| > |dy|`, pour qu'un
 *   défilement un peu oblique ne valide pas une réponse par accident.
 *
 * Le swipe est un raccourci, jamais le seul chemin : les boutons Vrai et Faux
 * sont toujours présents sous la carte.
 */

const THRESHOLD = 72;

export function SwipeArea({
  children,
  disabled = false,
  onSwipeRight,
  onSwipeLeft,
}: {
  children: ReactNode;
  disabled?: boolean;
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
}) {
  const origin = useRef<{ x: number; y: number } | null>(null);
  const horizontal = useRef(false);
  const [offset, setOffset] = useState(0);

  function handleDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled) return;
    origin.current = { x: event.clientX, y: event.clientY };
    horizontal.current = false;
  }

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (disabled || !origin.current) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;

    if (!horizontal.current) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      horizontal.current = Math.abs(dx) > Math.abs(dy);
      if (!horizontal.current) {
        origin.current = null;
        return;
      }
    }
    setOffset(dx);
  }

  function handleUp() {
    if (!origin.current || !horizontal.current) {
      origin.current = null;
      setOffset(0);
      return;
    }
    const travelled = offset;
    origin.current = null;
    horizontal.current = false;
    setOffset(0);

    if (travelled >= THRESHOLD) onSwipeRight();
    else if (travelled <= -THRESHOLD) onSwipeLeft();
  }

  const engaged = Math.abs(offset) >= THRESHOLD;

  return (
    <div
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      style={{
        transform: offset === 0 ? undefined : `translateX(${offset}px) rotate(${offset / 40}deg)`,
        touchAction: 'pan-y',
      }}
      className={`transition-[border-color] ${offset === 0 ? 'transition-transform duration-300' : ''} ${
        engaged ? (offset > 0 ? 'border-success' : 'border-danger') : ''
      }`}
    >
      {children}
    </div>
  );
}
