// Rule-based triage. Every rule maps to a public-health warning sign (CDC winter-weather,
// hypothermia, frostbite and carbon-monoxide guidance). It is not a diagnosis.

export type Answers = {
  unresponsive: boolean;      // not waking, not breathing normally
  confusion: boolean;         // confused, slurred speech, very drowsy, fumbling hands
  shiveringStopped: boolean;  // was shivering hard, now stopped while still cold
  infantCold: boolean;        // baby with bright red, cold skin or very low energy
  frostbite: boolean;         // white or grayish-yellow, waxy or numb skin
  coSymptoms: boolean;        // headache, dizziness, nausea, weakness
  fuelIndoors: boolean;       // generator, grill, car or fuel heater running inside or in garage
  coAlarm: boolean;           // CO alarm sounding
  chestPain: boolean;         // chest pain or pressure (e.g. while shoveling)
  fallInjury: boolean;        // fell on ice, cannot get up or bear weight
  noHeat: boolean;
  indoorTempF: number | null;
  vulnerable: boolean;        // infant, older adult, or someone with a chronic illness in the home
  powerMedical: boolean;      // oxygen, dialysis, or other device that needs power
  roadsBlocked: boolean;
};

export type Level = 'call911' | 'urgent' | 'prepare';
export type Result = { level: Level; reasons: string[]; doNow: string[] };

export const blank: Answers = {
  unresponsive: false, confusion: false, shiveringStopped: false, infantCold: false, frostbite: false,
  coSymptoms: false, fuelIndoors: false, coAlarm: false, chestPain: false, fallInjury: false,
  noHeat: false, indoorTempF: null, vulnerable: false, powerMedical: false, roadsBlocked: false,
};

export function triage(a: Answers): Result {
  const reasons: string[] = [];
  const doNow: string[] = [];
  const coRisk = a.coAlarm || (a.coSymptoms && a.fuelIndoors);

  if (coRisk) {
    reasons.push(a.coAlarm ? 'Carbon monoxide alarm is sounding' : 'Possible carbon monoxide poisoning: symptoms while fuel is burning indoors');
    doNow.push('Get everyone, pets too, outside into fresh air before you call. Do not go back in.');
  }
  if (a.unresponsive) { reasons.push('Someone is unresponsive or not breathing normally'); doNow.push('Tell the dispatcher right away; they will coach you through CPR if needed.'); }
  if (a.confusion || a.shiveringStopped) {
    reasons.push('Warning signs of severe hypothermia (confusion, slurred speech, drowsiness, or shivering that stopped)');
    doNow.push('Move them somewhere warm, remove wet clothing, warm the chest and core first with dry blankets. No hot baths, no rubbing.');
  }
  if (a.infantCold) { reasons.push('Infant with bright red, cold skin or very low energy'); doNow.push('Hold the baby skin-to-skin under blankets while you wait.'); }
  if (a.chestPain) { reasons.push('Chest pain or pressure'); doNow.push('Stop all activity and sit down. Unlock the door if you can.'); }
  if (a.fallInjury) { reasons.push('Fall on ice with an injury that stops them getting up'); doNow.push('Do not move them unless they are in danger; cover them to keep warm.'); }
  if (a.indoorTempF !== null && a.indoorTempF < 50 && a.vulnerable) reasons.push(`Indoor temperature ${a.indoorTempF}°F with a vulnerable person in the home`);
  if (a.powerMedical && a.noHeat) reasons.push('Power-dependent medical device during an outage');

  const emergency = coRisk || a.unresponsive || a.confusion || a.shiveringStopped || a.infantCold || a.chestPain || a.fallInjury
    || (a.indoorTempF !== null && a.indoorTempF < 50 && a.vulnerable) || (a.powerMedical && a.noHeat);
  if (emergency) return { level: 'call911', reasons, doNow };

  const urgentReasons: string[] = [];
  if (a.frostbite) { urgentReasons.push('Possible frostbite (white or grayish-yellow, waxy or numb skin)'); doNow.push('Get to a warm room. Soak in warm (not hot) water or use body heat. Do not rub it or use a heating pad. Seek care today.'); }
  if (a.noHeat) { urgentReasons.push('No heat in the home'); doNow.push('Call 211 or your local non-emergency line to find the nearest warming center. Close off unused rooms and layer dry clothing.'); }
  if (a.fuelIndoors) { urgentReasons.push('Fuel is burning indoors (generator, grill, car or fuel heater)'); doNow.push('Move generators outside, at least 20 feet from doors and windows. Never use a grill or car for heat indoors.'); }
  if (a.coSymptoms) { urgentReasons.push('Headache, dizziness or nausea'); doNow.push('If more than one person feels this, or it eases outside, treat it as carbon monoxide and call 911.'); }
  if (urgentReasons.length) return { level: 'urgent', reasons: urgentReasons, doNow };

  return {
    level: 'prepare', reasons: ['No emergency warning signs selected'],
    doNow: ['Keep phones charged, check on neighbors who live alone, and test your CO alarm.', 'If anything on this card changes, run it again.'],
  };
}

export type CallInfo = { name: string; address: string; crossStreet: string; people: number; callback: string };

export function callScript(a: Answers, r: Result, c: CallInfo): string[] {
  const lines: string[] = [];
  lines.push(`My emergency is: ${r.reasons[0] ?? 'winter weather problem'}.`);
  lines.push(`The address is ${c.address || '[your address]'}${c.crossStreet ? `, near ${c.crossStreet}` : ''}.`);
  lines.push(`${c.people} ${c.people === 1 ? 'person is' : 'people are'} here.${a.vulnerable ? ' That includes an infant, older adult, or someone with a chronic illness.' : ''}`);
  if (r.reasons.length > 1) lines.push(`Also: ${r.reasons.slice(1).join('; ')}.`);
  if (a.noHeat) lines.push(`We have no heat${a.indoorTempF !== null ? `; it is ${a.indoorTempF}°F inside` : ''}.`);
  if (a.fuelIndoors) lines.push('A generator, grill, car or fuel heater was running inside or in the garage.');
  if (a.powerMedical) lines.push('Someone uses a medical device that needs power.');
  if (a.roadsBlocked) lines.push('Our street or driveway is not plowed; responders may need to approach on foot.');
  lines.push(`My name is ${c.name || '[your name]'} and my callback number is ${c.callback || '[your number]'}.`);
  lines.push('Stay on the line and answer the dispatcher’s questions. Do not hang up first.');
  return lines;
}
