import { execSync } from 'child_process';

const ports = [4000, 5173, 5174, 5175];

for (const port of ports) {
  try {
    const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const lines = output.trim().split('\n');
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      const state = parts[3];
      const pid = parts[parts.length - 1];
      if (pid && pid !== '0' && (state === 'LISTENING' || parts[1]?.endsWith(`:${port}`))) {
        console.log(`Killing process on port ${port} with PID ${pid}`);
        try {
          execSync(`taskkill /F /PID ${pid}`);
        } catch (e) {}
      }
    }
  } catch (err) {
    // Port not in use
  }
}
console.log('Port cleanup completed.');
