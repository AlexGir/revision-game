import { describe, expect, it } from 'vitest';
import type { Streak } from '../types';
import { localDay, previousDay, registerActivity, visibleStreak } from './streak';

const empty: Streak = { current: 0, best: 0, lastActiveDay: null };

describe('localDay', () => {
  it('rend le jour local, pas le jour UTC', () => {
    // 23 h 30 le 31 décembre en heure locale : en UTC+1 c'est déjà le
    // 1er janvier, et `toISOString` donnerait le mauvais jour.
    const date = new Date(2026, 11, 31, 23, 30, 0);
    expect(localDay(date)).toBe('2026-12-31');
  });

  it('complète le mois et le jour sur deux chiffres', () => {
    expect(localDay(new Date(2026, 0, 5, 12, 0, 0))).toBe('2026-01-05');
  });
});

describe('previousDay', () => {
  it("recule d'un jour", () => {
    expect(previousDay('2026-11-26')).toBe('2026-11-25');
  });

  it('passe correctement un début de mois et une année bissextile', () => {
    expect(previousDay('2026-03-01')).toBe('2026-02-28');
    expect(previousDay('2024-03-01')).toBe('2024-02-29');
    expect(previousDay('2026-01-01')).toBe('2025-12-31');
  });

  it("reste juste autour d'un changement d'heure", () => {
    // Nuit du passage à l'heure d'été en France en 2026 : le calcul se fait
    // à midi, donc il ne peut pas tomber sur une heure inexistante.
    expect(previousDay('2026-03-30')).toBe('2026-03-29');
    expect(previousDay('2026-10-26')).toBe('2026-10-25');
  });
});

describe('registerActivity', () => {
  it('démarre une série à 1', () => {
    const result = registerActivity(empty, '2026-11-26');
    expect(result.streak).toEqual({ current: 1, best: 1, lastActiveDay: '2026-11-26' });
    expect(result.advanced).toBe(true);
  });

  it('ne compte pas deux fois le même jour', () => {
    const first = registerActivity(empty, '2026-11-26');
    const second = registerActivity(first.streak, '2026-11-26');
    expect(second.streak.current).toBe(1);
    expect(second.advanced).toBe(false);
  });

  it('prolonge la série au lendemain', () => {
    const result = registerActivity(
      { current: 3, best: 5, lastActiveDay: '2026-11-25' },
      '2026-11-26',
    );
    expect(result.streak.current).toBe(4);
    expect(result.streak.best).toBe(5);
    expect(result.advanced).toBe(true);
  });

  it('repart de 1 après un jour sauté, et garde le record', () => {
    const result = registerActivity(
      { current: 9, best: 9, lastActiveDay: '2026-11-20' },
      '2026-11-26',
    );
    expect(result.streak).toEqual({ current: 1, best: 9, lastActiveDay: '2026-11-26' });
    expect(result.reset).toBe(true);
  });

  it('met à jour le record quand la série le dépasse', () => {
    const result = registerActivity(
      { current: 6, best: 6, lastActiveDay: '2026-11-25' },
      '2026-11-26',
    );
    expect(result.streak.best).toBe(7);
  });
});

describe('visibleStreak', () => {
  it('affiche la série du jour et celle de la veille', () => {
    expect(visibleStreak({ current: 4, best: 4, lastActiveDay: '2026-11-26' }, '2026-11-26')).toBe(
      4,
    );
    expect(visibleStreak({ current: 4, best: 4, lastActiveDay: '2026-11-25' }, '2026-11-26')).toBe(
      4,
    );
  });

  it('affiche zéro pour une série déjà perdue, avant même de la réécrire', () => {
    expect(visibleStreak({ current: 4, best: 4, lastActiveDay: '2026-11-20' }, '2026-11-26')).toBe(
      0,
    );
    expect(visibleStreak({ current: 0, best: 0, lastActiveDay: null }, '2026-11-26')).toBe(0);
  });
});
