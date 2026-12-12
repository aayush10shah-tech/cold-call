# Cold Call

A winter-emergency card for households. Tick what is true right now (breathing and awareness, skin, fumes, the home). Cold Call tells you whether to **call 911 now**, **get help today**, or that no warning signs are selected; lists what to do while you wait; and writes the words to say to the dispatcher: what's wrong, address and cross street, how many people, whether a generator was running inside, power-dependent medical devices, and whether the driveway is unplowed so responders come ready.

Live: https://aayush10shah-tech.github.io/cold-call/ · Built for Hackstead: Winterfest (theme: winter emergency services).

## How it works
- `src/triage.ts` is a small rule set. Each rule maps to a public warning sign from CDC winter-weather guidance: severe hypothermia (confusion, slurred speech, drowsiness, shivering that stops), infant cold stress, frostbite, carbon monoxide (alarm, or symptoms while fuel burns indoors), chest pain while shoveling, falls on ice, and a cold home with a vulnerable person.
- Carbon monoxide always puts "get everyone outside" before calling.
- The script can be read aloud (browser speech), copied, or printed.
- Static site, no server, no accounts. Nothing typed leaves the page. A strict Content-Security-Policy blocks outside connections.

## Limits
- Not medical advice and not a replacement for 911. When in doubt, call.
- The 50 °F indoor threshold for a vulnerable person is a cautious rule of thumb chosen for this project, not an official cutoff.
- US numbers only (911, 211). Not tested with real callers or dispatchers.

## Run
`npm install`, `npm run dev`, `npm test` (7 tests on the triage rules and script).

## AI statement
This project was made by Aayush Shah with the assistance of Claude Code. Claude was used to propose the idea, write the code and test features, and draft the write-up, slides and demo video. The app itself uses no AI. The demo narration is Windows text-to-speech.

## Built during the event
All project code was written on Dec 12, 2026, during Hackstead: Winterfest. Reused: the MIT LICENSE, `.gitignore` and the GitHub Pages workflow from an earlier project of mine.

MIT License.
