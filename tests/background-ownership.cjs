'use strict';
// Synthetic CSS cascade regression, not a real Discord screenshot/fidelity test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const build = path.resolve(__dirname, '../build/system24-native.css');
assert.ok(fs.existsSync(build), 'Run npm run build first, native build is missing');
const css = fs.readFileSync(build, 'utf8');
assert.ok(css.includes('.bg_Fd0FEH'), 'Midnight root background must be included');
assert.ok(css.includes('.messagesWrapper_8AE1Qq'), 'Midnight separated chat must be included');
assert.ok(css.includes('--ascii-titles'), 'System24 source must be included');
assert.ok(!/@import[^;]*(?:midnight-discord|system24)[^;]*\.css/i.test(css), 'Native build must not import mutable remote theme stylesheets');
const postcss = require('postcss');
const inspect = (source, filename) => {
 const ast = postcss.parse(source, {from:filename});
 let count = 0;
 ast.walkDecls(declaration => {
  if (!/^(?:-webkit-)?background(?:-|$)/i.test(declaration.prop)) return;
  count++;
  let guarded = false;
  for (let ancestor = declaration.parent; ancestor; ancestor = ancestor.parent) {
   if (ancestor.type === 'atrule' && ancestor.name === 'container' && /style\(\s*--colors\s*:\s*on\s*\)/.test(ancestor.params)) guarded = true;
  }
  assert.ok(guarded, `${filename}:${declaration.source.start.line}: unguarded ${declaration.prop} in ${declaration.parent.selector || declaration.parent.name}`);
 });
 return count;
};
const declarationCount = inspect(css, build);
assert.ok(declarationCount >= 80, `Incomplete background declaration coverage: ${declarationCount}`);
inspect(fs.readFileSync(path.resolve(__dirname, '../theme/system24.theme.css'), 'utf8'), 'theme/system24.theme.css');
console.log(`PASS: ${declarationCount} build background declarations and all fork background declarations guarded by --colors:on`);
if (process.argv.includes('--static')) process.exit(0);
const browsers = [process.env.BROWSER, ...[process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean).flatMap(base => [path.join(base, 'Microsoft/Edge/Application/msedge.exe'), path.join(base, 'Google/Chrome/Application/chrome.exe')]), '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const browser = browsers.find(file => fs.existsSync(file));
assert.ok(browser, 'Chromium browser required. Set BROWSER to its executable path');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'system24-background-'));
const fixtureURL = pathToFileURL(path.resolve(__dirname, process.argv[2] || 'background-ownership.html'));
if (process.env.DISCORD_CSS) fixtureURL.searchParams.set('native-css', pathToFileURL(path.resolve(process.env.DISCORD_CSS)).href);
const page = fixtureURL.href;
const child = spawn(browser, ['--headless', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files', `--user-data-dir=${profile}`, '--remote-debugging-port=0', page], {windowsHide:true, stdio:'ignore'});
let ws;
let launchError;
child.on('error', error => { launchError = error; });
const timeout = setTimeout(() => { console.error('Background matrix timed out'); child.kill(); process.exitCode = 1; ws?.close(); }, 30000);
(async () => {
 const portFile = path.join(profile, 'DevToolsActivePort');
 for (let i=0; i<100 && !fs.existsSync(portFile); i++) { if (launchError) throw launchError; await wait(100); }
 assert.ok(fs.existsSync(portFile), 'Browser did not expose a debugging port');
 const port = fs.readFileSync(portFile,'utf8').split(/\r?\n/)[0];
 let target;
 for (let i=0; i<50 && !target; i++) {
  target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(tab => tab.url === page);
  if (!target) await wait(100);
 }
 assert.ok(target, 'Fixture page was not loaded');
 ws = new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject) => { ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
 const result = await new Promise((resolve,reject) => {
  ws.addEventListener('message', ({data}) => {
   const message = JSON.parse(data);
   if (message.id !== 1) return;
   if (message.error || message.result?.exceptionDetails) reject(Error(JSON.stringify(message)));
   else resolve(message.result?.result?.value);
  });
  ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:'new Promise(resolve => { let attempts = 200; const timer = setInterval(() => { const result = document.querySelector("#result")?.textContent; if ((result && result !== "PENDING") || --attempts === 0) { clearInterval(timer); resolve(result || "FAIL: missing result"); } }, 100); })',awaitPromise:true,returnByValue:true}}));
 });
 assert.ok(typeof result === 'string' && result.startsWith('PASS:'), result || 'Fixture returned no result');
 console.log(result);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
 clearTimeout(timeout);
 ws?.close();
 child.kill();
 // Chromium may release profile files slightly after process termination.
 for (let i=0; i<10; i++) {
  try { fs.rmSync(profile,{recursive:true,force:true}); break; }
  catch { await wait(100); }
 }
});
