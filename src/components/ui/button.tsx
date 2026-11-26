import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * Bouton de l'application.
 *
 * Le portfolio de référence n'a aucun composant interactif : ses boutons sont
 * des classes Tailwind écrites sur place, ce qui suffit à un site vitrine. Une
 * application de quiz en pose des dizaines, avec des états, donc le composant
 * existe ici. Il n'invente rien : il ne fait qu'assembler les tokens du design
 * system.
 *
 * `buttonStyles` est exporté séparément pour qu'un `<Link>` Next puisse porter
 * exactement la même apparence sans qu'on duplique les classes.
 */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent-strong text-accent-fg hover:-translate-y-0.5',
  secondary: 'border-2 border-rule text-fg hover:bg-surface',
  ghost: 'text-muted hover:text-fg',
};

const SIZES: Record<ButtonSize, string> = {
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md'): string {
  return [
    'inline-flex items-center justify-center gap-2 font-medium',
    'transition-[transform,background-color,color] duration-200',
    'disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
  ].join(' ');
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={`${buttonStyles(variant, size)} ${className}`} {...rest}>
      {children}
    </button>
  );
}
