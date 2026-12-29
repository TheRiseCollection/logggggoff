#!/usr/bin/env node
const psList = require('ps-list');
const chalk = require('chalk');
const commander = require('commander');
const { version, description } = require('./package.json');
const program = new commander.Command();
// Process type categories with colors
const PROCESS_TYPES = {
    Browser: {
        color: chalk.cyan,
        matches: ['chrome', 'firefox', 'safari', 'msedge', 'edge', 'opera']
    },
    'Editor/IDE': {
        color: chalk.magenta,
        matches: ['code', 'visual studio code', 'sublime text', 'atom', 'notepad++', 'webstorm', 'pycharm', 'intellij idea', 'notepad', 'textedit']
    },
    Office: {
        color: chalk.yellow,
        matches: ['excel', 'word', 'winword', 'powerpoint', 'powerpnt', 'outlook', 'onenote', 'teams', 'ms-teams', 'slack', 'zoom', 'skype']
    },
    System: {
        color: chalk.gray,
        matches: ['cmd.exe', 'node.exe', 'bash', 'zsh', 'system', '/system/library/', 'idle', 'svchost.exe', 'explorer.exe', 'finder', 'dock', 'kernel_task']
    },
    Other: {
        color: chalk.white,
        matches: [] // Default for anything not matched
    }
};
// Simple descriptions for common processes
const PROCESS_DESCRIPTIONS = {
    'chrome': 'Google Chrome web browser.',
    'firefox': 'Mozilla Firefox web browser.',
    'safari': 'Apple Safari web browser.',
    'msedge': 'Microsoft Edge web browser.',
    'edge': 'Microsoft Edge web browser.',
    'opera': 'Opera web browser.',
    'code': 'Visual Studio Code editor.',
    'visual studio code': 'Visual Studio Code editor.',
    'sublime text': 'Sublime Text editor.',
    'atom': 'Atom text editor.',
    'notepad++': 'Notepad++ text editor.',
    'webstorm': 'WebStorm IDE for web development.',
    'pycharm': 'PyCharm IDE for Python development.',
    'intellij idea': 'IntelliJ IDEA for Java/general development.',
    'excel': 'Microsoft Excel spreadsheet software.',
    'word': 'Microsoft Word document editor.',
    'winword': 'Microsoft Word document editor.',
    'powerpoint': 'Microsoft PowerPoint presentation software.',
    'powerpnt': 'Microsoft PowerPoint presentation software.',
    'outlook': 'Microsoft Outlook email client.',
    'onenote': 'Microsoft OneNote note-taking app.',
    'teams': 'Microsoft Teams collaboration platform.',
    'ms-teams': 'Microsoft Teams collaboration platform.',
    'slack': 'Slack messaging and collaboration tool.',
    'zoom': 'Zoom video conferencing app.',
    'skype': 'Skype communication app.',
    'notepad': 'Basic Windows text editor.',
    'textedit': 'Basic macOS text editor.',
    'cmd.exe': 'Windows Command Prompt.',
    'node.exe': 'Node.js runtime environment.',
    'bash': 'Unix shell for command-line tasks.',
    'zsh': 'Z Shell, an enhanced Unix shell.',
    'system': 'Core macOS system process.',
    '/system/library/': 'Core macOS system process.',   // all that macOS gives of the name: the first 16 characters
    'idle': 'System idle process (low CPU usage).',
    'svchost.exe': 'Windows service host process.',
    'explorer.exe': 'Windows File Explorer.',
    'finder': 'macOS file management app.',
    'dock': 'macOS Dock for app launching.',
    'kernel_task': 'macOS kernel management process.'
};
// The known name as a whole word: "Google Chrome Helper", "/bin/zsh", "-zsh", "zoom.us" and "pycharm64.exe" match, but
// "Docker" is not the Dock and "knowledge-agent" is not Edge.
function isNamed(name, known) {
    const word = known.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^-?|[\\s/])${word}(?:64)?(?=$|[\\s.])`, 'i').test(name);
}
function getProcessType(name) {
    for (const [type, { matches }] of Object.entries(PROCESS_TYPES)) {
        if (matches.some(match => isNamed(name, match))) {
            return type;
        }
    }
    return 'Other';
}
function getProcessDescription(name) {
    for (const [key, desc] of Object.entries(PROCESS_DESCRIPTIONS)) {
        if (isNamed(name, key)) return desc;
    }
    return 'A running process (purpose unknown).';
}
async function getAllProcesses() {
    const tasks = await psList();
    return tasks.filter(task => task.name !== process.argv[1]); // Exclude logggggoff itself
}
async function listProcesses() {
    console.log(chalk.bgMagenta.white.bold('Logggggoff Process List'));
    const processes = await getAllProcesses();
    if (processes.length === 0) {
        console.log(chalk.yellow('No processes detected.'));
        return;
    }
    console.log(chalk.green('\nRunning Processes:'));
    processes.forEach((proc, i) => {
        const type = getProcessType(proc.name);
        const colorFn = PROCESS_TYPES[type].color;
        console.log(colorFn(`${i + 1}. ${proc.name} (PID: ${proc.pid}) - ${getProcessDescription(proc.name)} [${type}]`));
    });
}
// Waits up to 5 seconds for a process to be gone.
async function isGone(pid) {
    for (let i = 0; i < 50; i++) {
        try { process.kill(pid, 0); } catch (err) { return err.code === 'ESRCH'; }
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    return false;
}
async function killSpecificProcess(pid) {
    try {
        // Digits only: process.kill reads 0 and negative numbers as process groups.
        if (!/^[1-9]\d*$/.test(pid)) throw new Error('the PID must be a positive whole number');
        const proc = (await psList()).find(p => p.pid === Number(pid));
        // The command line, as macOS cuts the name to 16 characters ("/Users/someone/"). Windows has only the name.
        const what = proc ? (proc.cmd || proc.name).slice(0, 120) : 'not in the process list';
        console.log(chalk.bgMagenta.white.bold(` :rocket: Killing Process ${pid} (${what})... `));
        process.kill(Number(pid), 'SIGTERM');
        if (!await isGone(Number(pid))) throw new Error('it was asked to close and is still running');
        console.log(chalk.green(`✓ Process ${pid} closed`));
    } catch (err) {
        console.error(chalk.red(`Failed to close process ${pid}: ${err.message}`));
        process.exit(1);
    }
}
// Set up commander
program
    .version(version)
    .description(description || 'A colorful, cross-platform CLI tool to list processes or terminate a specific process by PID');
program
    .command('list')
    .description('Display all running processes with descriptions and types')
    .action(() => {
        listProcesses().catch(err => {
            console.error(chalk.red('Error:', err.message));
            process.exit(1);
        });
    });
// `logggggoff` lists; `logggggoff <pid> run` closes. Arguments of the program itself, as commander matches
// subcommands by name and a PID is not one.
program
    .argument('[pid]', 'PID to close, followed by "run" (e.g., logggggoff 525 run)')
    .argument('[run]', 'the word "run", to confirm')
    .action((pid, run) => {
        if (pid !== undefined && run !== 'run') program.error(`error: to close a process: logggggoff <pid> run`);
        (pid === undefined ? listProcesses() : killSpecificProcess(pid)).catch(err => {
            console.error(chalk.red('Error:', err.message));
            process.exit(1);
        });
    });
if (require.main === module) program.parse(process.argv);
module.exports = { getProcessType, getProcessDescription };
