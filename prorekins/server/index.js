'use strict';

// This extension connects to the installed proRēķins app; the app retains
// responsibility for consent, company scope, confirmations, allowances, the archive
// and every invoice operation. It only relays MCP messages over stdio.
const {spawn} = require('node:child_process');
const {accessSync, constants} = require('node:fs');
const {basename, isAbsolute, join} = require('node:path');

const guide = 'https://prorekins.lv/en/ai';
const defaults = {
  darwin: '/Applications/prorekins.app/Contents/MacOS/prorekins-mcp',
  win32: '', // no execution alias yet: set the helper path
};
const helperName = process.platform === 'win32' ? 'prorekins-mcp.exe' : 'prorekins-mcp';

function fail(message) {
  process.stderr.write(`proRēķins: ${message} See ${guide}\n`);
  process.exit(1);
}

// An empty setting, or a client that leaves ${user_config.*} unexpanded,
// means the installed app's default location.
const configured = (process.env.PROREKINS_MCP_PATH || '').trim();
const command = configured && !configured.startsWith('${') ? configured : defaults[process.platform];
if (!command) fail('This extension supports proRēķins for macOS and Windows; on Windows set the helper path.');
if (!isAbsolute(command) || basename(command).toLowerCase() !== helperName) {
  fail(`Set the helper path to the ${helperName} of the installed proRēķins app (beside the app executable).`);
}
try {
  accessSync(command, process.platform === 'win32' ? constants.F_OK : constants.X_OK);
} catch (_) {
  fail(`proRēķins' MCP helper was not found at ${command}. Install proRēķins, open it, accept the current terms and keep Settings → AI assistants on, then restart this client. If proRēķins is installed elsewhere, set the helper path in the extension settings.`);
}

const child = spawn(command, [], {stdio: ['pipe', 'pipe', 'inherit'], shell: false});
process.stdin.pipe(child.stdin);
child.stdout.pipe(process.stdout);
child.stdin.on('error', error => {
  if (error.code !== 'EPIPE') process.stderr.write(`proRēķins transport: ${error.message}\n`);
});
child.on('error', error => {
  process.stderr.write(`Could not start the proRēķins MCP helper: ${error.message}\n`);
  process.exitCode = 1;
});
child.on('exit', (code, signal) => {
  process.stdin.unpipe(child.stdin);
  process.stdin.pause();
  process.exitCode = signal ? 1 : (code || 0);
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
