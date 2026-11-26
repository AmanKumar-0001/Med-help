import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const chromeUserData = 'C:\\Users\\User\\AppData\\Local\\Google\\Chrome\\User Data';
const portFile = path.join(chromeUserData, 'DevToolsActivePort');

if (!fs.existsSync(chromeUserData)) {
  fs.mkdirSync(chromeUserData, { recursive: true });
}

console.log('[BrowserBridge] Starting Edge with remote debugging...');
const proc = spawn(edgePath, [
  '--remote-debugging-port=9222',
  `--user-data-dir=${chromeUserData}`,
  '--headless',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check'
]);

proc.stderr.on('data', (data) => {
  const text = data.toString();
  console.log('[BrowserBridge STDERR]', text);
  const match = text.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)(\/devtools\/browser\/[a-f0-9-]+)/i);
  if (match) {
    const port = match[1];
    const wsPath = match[2];
    fs.writeFileSync(portFile, `${port}\n${wsPath}\n`, 'utf8');
    console.log(`[BrowserBridge] Successfully wrote DevToolsActivePort: port=${port}, path=${wsPath}`);
  }
});

proc.on('exit', (code) => {
  console.log('[BrowserBridge] Browser process exited with code', code);
  try {
    if (fs.existsSync(portFile)) fs.unlinkSync(portFile);
  } catch (e) {}
});

process.on('SIGINT', () => { proc.kill(); process.exit(); });
process.on('SIGTERM', () => { proc.kill(); process.exit(); });
