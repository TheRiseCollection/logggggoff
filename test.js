// Closes real child processes through the CLI, the way the README says to.
const assert = require('assert');
const { spawn, execFile } = require('child_process');
const { getProcessType, getProcessDescription } = require('./index.js');
// Not spawnSync: this process has to notice its child ending, or the child stays listed and looks alive.
const cli = (...args) => new Promise(resolve => execFile(process.execPath, [`${__dirname}/index.js`, ...args], (err, stdout, stderr) =>
  resolve({ status: err ? err.code : 0, stdout, stderr })));
const ready = (code) => new Promise(resolve => {
  const child = spawn(process.execPath, ['-e', `${code}; setInterval(() => {}, 1000); console.log('up')`]);
  child.stdout.once('data', () => resolve(child));
});

(async () => {
  const child = await ready('');
  for (const bad of [['0', 'run'], ['1;true', 'run'], ['abc', 'run'], [String(child.pid)], [String(child.pid), 'walk']]) {
    assert.strictEqual((await cli(...bad)).status, 1, bad.join(' '));
  }
  assert.strictEqual(child.signalCode, null);
  for (const args of [[], ['list']]) assert.match((await cli(...args)).stdout, /Running Processes:/);
  const r = await cli(String(child.pid), 'run');
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`Killing Process ${child.pid} \\(.*node.*\\)`, 'i'));   // names it before closing it
  assert.match(r.stdout, /closed/);
  assert.strictEqual(child.signalCode, 'SIGTERM');

  if (process.platform !== 'win32') {   // Windows ends a process at once, it cannot refuse
    const stubborn = await ready("process.on('SIGTERM', () => {})");
    const s = await cli(String(stubborn.pid), 'run');
    stubborn.kill('SIGKILL');
    assert.strictEqual(s.status, 1);
    assert.doesNotMatch(s.stdout, /closed/);
    assert.match(s.stderr, /still running/);
  }

  for (const name of ['Docker', 'com.docker.backend', 'knowledge-agent', 'passwordd', 'encoder'])
    assert.deepStrictEqual([getProcessType(name), getProcessDescription(name)], ['Other', 'A running process (purpose unknown).'], name);
  for (const [name, type] of [['Google Chrome Helper', 'Browser'], ['msedge.exe', 'Browser'], ['/bin/zsh', 'System'], ['-zsh', 'System'], ['Dock', 'System'], ['/System/Library/', 'System'],
    ['zoom.us', 'Office'], ['WINWORD.EXE', 'Office'], ['ms-teams.exe', 'Office'], ['notepad++.exe', 'Editor/IDE'], ['pycharm64.exe', 'Editor/IDE'], ['Code Helper', 'Editor/IDE']])
    assert.strictEqual(getProcessType(name), type, name);
  assert.strictEqual(getProcessDescription('notepad++.exe'), 'Notepad++ text editor.');
  console.log('logggggoff: ok');
})().catch(err => { console.error(err); process.exit(1); });
