import { describe, expect, it } from 'vitest';
import { levelFromXp, xpToReachLevel } from './levels';

describe('xpToReachLevel', () => {
  it('place le niveau 1 à zéro XP', () => {
    expect(xpToReachLevel(1)).toBe(0);
    expect(xpToReachLevel(0)).toBe(0);
  });

  it('suit une courbe croissante', () => {
    expect(xpToReachLevel(2)).toBe(100);
    expect(xpToReachLevel(3)).toBe(250);
    expect(xpToReachLevel(4)).toBe(450);
    expect(xpToReachLevel(5)).toBeGreaterThan(xpToReachLevel(4));
  });
});

describe('levelFromXp', () => {
  it('démarre au niveau 1', () => {
    expect(levelFromXp(0)).toEqual({ level: 1, xpInLevel: 0, xpForNextLevel: 100, percent: 0 });
  });

  it('monte exactement au seuil', () => {
    expect(levelFromXp(99).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(249).level).toBe(2);
    expect(levelFromXp(250).level).toBe(3);
  });

  it('donne la progression dans le niveau courant', () => {
    const progress = levelFromXp(175);
    expect(progress.level).toBe(2);
    expect(progress.xpInLevel).toBe(75);
    expect(progress.xpForNextLevel).toBe(150);
    expect(progress.percent).toBe(50);
  });

  it('ne casse pas sur une valeur négative ou décimale', () => {
    expect(levelFromXp(-50).level).toBe(1);
    expect(levelFromXp(100.9).level).toBe(2);
  });
});
