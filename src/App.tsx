import { useMemo, useState } from 'react';
import { Answers, blank, callScript, triage, CallInfo } from './triage';

type Key = Exclude<keyof Answers, 'indoorTempF'>;
const groups: { title: string; items: [Key, string][] }[] = [
  { title: 'Breathing and awareness', items: [
    ['unresponsive', 'Someone won’t wake up or isn’t breathing normally'],
    ['confusion', 'Someone is confused, slurring words, very drowsy, or fumbling'],
    ['shiveringStopped', 'Someone was shivering hard and has stopped, but is still cold'],
    ['infantCold', 'A baby has bright red, cold skin or very low energy'],
    ['chestPain', 'Chest pain or pressure (for example after shoveling)'],
    ['fallInjury', 'Someone fell on ice and can’t get up or put weight on a leg'],
  ] },
  { title: 'Skin', items: [['frostbite', 'Skin is white or grayish-yellow, waxy, hard or numb']] },
  { title: 'Fumes', items: [
    ['coAlarm', 'The carbon monoxide alarm is going off'],
    ['fuelIndoors', 'A generator, grill, car or fuel heater is running inside or in the garage'],
    ['coSymptoms', 'People have a headache, dizziness, nausea or feel weak'],
  ] },
  { title: 'The home', items: [
    ['noHeat', 'No heat (power or furnace out)'],
    ['vulnerable', 'An infant, older adult, or someone with a chronic illness lives here'],
    ['powerMedical', 'Someone uses oxygen, dialysis or another device that needs power'],
    ['roadsBlocked', 'The street or driveway isn’t plowed'],
  ] },
];

const stamp = { call911: 'CALL 911 NOW', urgent: 'GET HELP TODAY', prepare: 'NO WARNING SIGNS' } as const;

export default function App() {
  const [a, setA] = useState<Answers>(blank);
  const [c, setC] = useState<CallInfo>({ name: '', address: '', crossStreet: '', people: 1, callback: '' });
  const r = useMemo(() => triage(a), [a]);
  const script = useMemo(() => callScript(a, r, c), [a, r, c]);
  const speak = () => { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(script.join(' '))); };

  return (
    <div className="page">
      <header>
        <h1>Cold Call</h1>
        <p>A winter-emergency card. Tick what is true right now. It tells you whether to call 911, what to do while you wait, and writes the words to say to the dispatcher.</p>
      </header>
      <main>
        <form className="questions" onSubmit={(e) => e.preventDefault()}>
          {groups.map((g) => (
            <fieldset key={g.title}>
              <legend>{g.title}</legend>
              {g.items.map(([k, label]) => (
                <label key={k} className={a[k] ? 'on' : ''}>
                  <input type="checkbox" checked={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.checked })} />
                  <span>{label}</span>
                </label>
              ))}
              {g.title === 'The home' && (
                <label className="num">Indoor temperature (°F, if known)
                  <input type="number" inputMode="numeric" value={a.indoorTempF ?? ''}
                    onChange={(e) => setA({ ...a, indoorTempF: e.target.value === '' ? null : Number(e.target.value) })} />
                </label>
              )}
            </fieldset>
          ))}
          <fieldset>
            <legend>For the call (stays on this device)</legend>
            <div className="grid">
              <label className="num">Address<input value={c.address} onChange={(e) => setC({ ...c, address: e.target.value })} /></label>
              <label className="num">Nearest cross street<input value={c.crossStreet} onChange={(e) => setC({ ...c, crossStreet: e.target.value })} /></label>
              <label className="num">Your name<input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></label>
              <label className="num">Callback number<input value={c.callback} onChange={(e) => setC({ ...c, callback: e.target.value })} /></label>
              <label className="num">People here<input type="number" min={1} value={c.people} onChange={(e) => setC({ ...c, people: Math.max(1, Number(e.target.value) || 1) })} /></label>
            </div>
          </fieldset>
        </form>
        <aside className={`card ${r.level}`} aria-live="polite">
          <div className="stamp">{stamp[r.level]}</div>
          <ul className="why">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
          <h2>Do this now</h2>
          <ol>{r.doNow.map((x) => <li key={x}>{x}</li>)}</ol>
          {r.level !== 'prepare' && (<>
            <h2>{r.level === 'call911' ? 'Say this to 911' : 'If it gets worse, say this to 911'}</h2>
            <div className="script">{script.map((x) => <p key={x}>{x}</p>)}</div>
            <div className="btns">
              <button type="button" onClick={speak}>Read it aloud</button>
              <button type="button" onClick={() => navigator.clipboard.writeText(script.join('\n'))}>Copy</button>
              <button type="button" onClick={() => window.print()}>Print</button>
            </div>
          </>)}
        </aside>
      </main>
      <footer>
        Not medical advice and not a replacement for 911. When in doubt, call. Warning signs follow CDC guidance on hypothermia, frostbite and carbon monoxide.
        Nothing you type leaves this page. Made by Aayush Shah with the assistance of Claude Code.
      </footer>
    </div>
  );
}
