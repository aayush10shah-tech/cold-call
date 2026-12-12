import { describe, it, expect } from 'vitest';
import { triage, blank, callScript } from '../src/triage';

describe('triage', () => {
  it('nothing selected means prepare', () => expect(triage(blank).level).toBe('prepare'));
  it('CO alarm is an emergency and says get outside first', () => {
    const r = triage({ ...blank, coAlarm: true });
    expect(r.level).toBe('call911');
    expect(r.doNow[0]).toMatch(/outside/);
  });
  it('headache alone is urgent, but with fuel indoors it is 911', () => {
    expect(triage({ ...blank, coSymptoms: true }).level).toBe('urgent');
    expect(triage({ ...blank, coSymptoms: true, fuelIndoors: true }).level).toBe('call911');
  });
  it('shivering that stopped is 911', () => expect(triage({ ...blank, shiveringStopped: true }).level).toBe('call911'));
  it('no heat is urgent unless cold home has a vulnerable person', () => {
    expect(triage({ ...blank, noHeat: true, indoorTempF: 55 }).level).toBe('urgent');
    expect(triage({ ...blank, noHeat: true, indoorTempF: 45, vulnerable: true }).level).toBe('call911');
  });
  it('frostbite alone is urgent', () => expect(triage({ ...blank, frostbite: true }).level).toBe('urgent'));
  it('script includes address and access note', () => {
    const a = { ...blank, coAlarm: true, roadsBlocked: true };
    const s = callScript(a, triage(a), { name: 'Sam', address: '12 Fir Ln', crossStreet: '', people: 3, callback: '555-0100' }).join(' ');
    expect(s).toContain('12 Fir Ln');
    expect(s).toMatch(/on foot/);
    expect(s).toContain('3 people');
  });
});
