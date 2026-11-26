import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const userDataDir = 'C:\\Users\\User\\AppData\\Local\\Google\\Chrome\\User Data';

const proc = spawn(edgePath, [
  '--remote-debugging-port=9222',
  `--user-data-dir=${userDataDir}`,
  '--headless',
  '--disable-gpu'
]);

proc.stdout?.on('data', d => console.log('stdout:', d.toString()));
proc.stderr?.on('data', d => console.log('stderr:', d.toString()));
proc.on('exit', (code, sig) => console.log('exit:', code, sig));

setTimeout(() => {
  const portFile = path.join(userDataDir, 'DevToolsActivePort');
  console.log('DevToolsActivePort exists:', fs.existsSync(portFile));
  if (fs.existsSync(portFile)) {
    console.log('DevToolsActivePort contents:', fs.readFileSync(portFile, 'utf8'));
  }
  proc.kill();
  process.exit(0);
}, 4000);
