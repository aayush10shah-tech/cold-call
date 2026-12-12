import { chromium } from 'playwright-core';
import os from 'node:os';
const exe = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const URL = 'http://localhost:4317/';
const mode = process.argv[2];
const b = await chromium.launch({ executablePath: exe });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1,
  ...(mode === 'video' ? { recordVideo: { dir: 'submission/raw', size: { width: 1280, height: 800 } } } : {}) });
const p = await ctx.newPage();
await p.goto(URL); await p.waitForTimeout(800);
const tick = (t) => p.getByText(t, { exact: false }).first().click();
const fill = (l, v) => p.getByLabel(l).fill(v);
const shot = async (n) => { if (mode !== 'video') await p.screenshot({ path: `submission/screenshots/${n}.png` }); };
const w = (ms) => p.waitForTimeout(mode === 'video' ? ms : 150);
// scene timings (video): 0-8 intro, 8-26 no heat, 26-44 vulnerable cold, 44-70 CO, 70-84 frostbite
await shot('1-blank'); await w(8000);
await tick('No heat'); await fill('Indoor temperature', '55'); await w(5000); await shot('2-no-heat-urgent'); await w(13000);
await tick('An infant, older adult'); await fill('Indoor temperature', '45'); await w(5000); await shot('3-cold-home-911'); await w(13000);
await p.reload(); await w(800);
await tick('carbon monoxide alarm'); await tick('generator, grill');
await fill('Address', '418 Cedar Hollow Rd'); await fill('Nearest cross street', 'Pine St'); await fill('Your name', 'Sam');
await fill('Callback number', '555-0142'); await fill('People here', '4'); await tick('isn’t plowed'); await w(4000);
await shot('4-carbon-monoxide-script'); await w(21000);
await p.reload(); await w(500); await tick('grayish-yellow'); await w(4000); await shot('5-frostbite'); await w(9500);
if (mode !== 'video') { await p.setViewportSize({ width: 390, height: 844 }); await tick('carbon monoxide alarm'); await p.waitForTimeout(300); await shot('6-phone'); }
await ctx.close(); await b.close();
