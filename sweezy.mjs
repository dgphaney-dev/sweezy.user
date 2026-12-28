#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_FILE = path.join(__dirname, 'disponiveis.txt');
const CHECKED_FILE = path.join(__dirname, 'verificados.txt');
const LIST_FILE = path.join(__dirname, 'lista.txt');

// Cores ANSI compatíveis com CMD, PowerShell e Windows Terminal
const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  brightCyan: '\x1b[96m',
  green: '\x1b[32m',
  brightGreen: '\x1b[92m',
  red: '\x1b[31m',
  brightRed: '\x1b[91m',
  yellow: '\x1b[33m',
  brightYellow: '\x1b[93m',
  white: '\x1b[97m',
  gray: '\x1b[90m',
};

const BANNER = `
${C.brightGreen}  ███████╗██╗    ██╗███████╗███████╗███████╗██╗   ██╗    ██╗   ██╗███████╗███████╗██████╗ 
  ██╔════╝██║    ██║██╔════╝██╔════╝╚══███╔╝╚██╗ ██╔╝    ██║   ██║██╔════╝██╔════╝██╔══██╗
  ███████╗██║ █╗ ██║█████╗  █████╗    ███╔╝  ╚████╔╝     ██║   ██║███████╗█████╗  ██████╔╝
  ╚════██║██║███╗██║██╔══╝  ██╔══╝   ███╔╝    ╚██╔╝      ██║   ██║╚════██║██╔══╝  ██╔══██╗
  ███████║╚███╔███╔╝███████╗███████╗███████╗   ██║   ██╗ ╚██████╔╝███████║███████╗██║  ██║
  ╚══════╝ ╚══╝╚══╝ ╚══════╝╚══════╝╚══════╝   ╚═╝   ╚═╝  ╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝${C.reset}
${C.gray}  ─────────────────────────────────────────────────────────────────────────────────────────${C.reset}
  ${C.brightCyan}Discord Username Checker${C.reset} ${C.gray}|${C.reset} ${C.white}PRO Edition (CMD / PowerShell)${C.reset} ${C.gray}|${C.reset} ${C.green}v2.0${C.reset}
`;

const PT_WORDS = [
  'lucas', 'gabriel', 'mateus', 'pedro', 'rafael', 'bruno', 'thiago', 'felipe', 'gustavo', 'rodrigo',
  'leonardo', 'vinicius', 'eduardo', 'guilherme', 'henrique', 'daniel', 'marcos', 'andre', 'caio', 'igor',
  'diego', 'vitor', 'joao', 'arthur', 'bernardo', 'heitor', 'davi', 'lorenzo', 'theo', 'miguel',
  'alice', 'sophia', 'helena', 'valentina', 'laura', 'isabella', 'manuela', 'julia', 'heloisa', 'luiza',
  'maria', 'lorena', 'livia', 'giovanna', 'beatriz', 'mariana', 'camila', 'amanda', 'fernanda', 'larissa',
  'leticia', 'juliana', 'carolina', 'patricia', 'aline', 'bianca', 'natalia', 'paula', 'renata', 'sabrina',
  'nuvem', 'estrela', 'sol', 'lua', 'mar', 'vento', 'fogo', 'terra', 'agua', 'raio',
  'trovao', 'sombra', 'luz', 'noite', 'dia', 'tempo', 'sonho', 'vida', 'arte', 'paz',
  'forca', 'coragem', 'honra', 'gloria', 'vitoria', 'destino', 'acaso', 'magia', 'lenda', 'mito',
  'lobo', 'aguia', 'leao', 'tigre', 'falcao', 'corvo', 'dragao', 'fenix', 'gato', 'raposa',
  'azul', 'verde', 'roxo', 'preto', 'branco', 'ouro', 'prata', 'rubi', 'safira', 'jade',
];

const EN_WORDS = [
  'alex', 'james', 'john', 'robert', 'michael', 'william', 'david', 'richard', 'joseph', 'thomas',
  'charles', 'christopher', 'daniel', 'matthew', 'anthony', 'mark', 'donald', 'steven', 'paul', 'andrew',
  'joshua', 'kenneth', 'kevin', 'brian', 'george', 'timothy', 'ronald', 'edward', 'jason', 'jeffrey',
  'ryan', 'jacob', 'gary', 'nicholas', 'eric', 'jonathan', 'stephen', 'larry', 'justin', 'scott',
  'emma', 'olivia', 'ava', 'isabella', 'sophia', 'charlotte', 'mia', 'amelia', 'harper', 'evelyn',
  'abigail', 'emily', 'elizabeth', 'mila', 'ella', 'avery', 'sofia', 'camila', 'aria', 'scarlett',
  'cloud', 'star', 'sun', 'moon', 'ocean', 'wind', 'fire', 'earth', 'water', 'storm',
  'thunder', 'shadow', 'light', 'night', 'day', 'time', 'dream', 'life', 'art', 'peace',
  'force', 'brave', 'honor', 'glory', 'fate', 'magic', 'legend', 'myth', 'ghost', 'spirit',
  'wolf', 'eagle', 'lion', 'tiger', 'falcon', 'raven', 'dragon', 'phoenix', 'cat', 'fox',
  'blue', 'green', 'purple', 'black', 'white', 'gold', 'silver', 'ruby', 'jade', 'onyx',
];

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789_.';

let stopRequested = false;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isValidDiscordUsername(username) {
  if (username.length < 2 || username.length > 32) return false;
  if (!/^[a-z0-9_.]+$/.test(username)) return false;
  if (username.includes('..')) return false;
  return true;
}

function randomFrom(str, len) {
  for (let attempt = 0; attempt < 20; attempt++) {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += str[Math.floor(Math.random() * str.length)];
    }
    if (isValidDiscordUsername(out)) return out;
  }
  return 'abcd';
}

function generateUsername(mode) {
  switch (mode) {
    case '3l': return randomFrom(LETTERS, 3);
    case '3c': return randomFrom(CHARS, 3);
    case '3n': return randomFrom(NUMBERS, 3);
    case '4l': return randomFrom(LETTERS, 4);
    case '4c': return randomFrom(CHARS, 4);
    case '4n': return randomFrom(NUMBERS, 4);
    default: return randomFrom(LETTERS, 4);
  }
}

function loadCheckedSet() {
  const set = new Set();
  for (const file of [CHECKED_FILE, OUTPUT_FILE]) {
    if (fs.existsSync(file)) {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const clean = line.trim().toLowerCase();
        if (clean) set.add(clean);
      }
    }
  }
  return set;
}

async function checkDiscordUsername(username) {
  const url = 'https://discord.com/api/v9/unique-username/username-attempt-unauthed';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({ username }),
    });

    if (res.status === 429) {
      const data = await res.json().catch(() => ({}));
      const retryAfter = typeof data.retry_after === 'number' ? data.retry_after : 3600;
      return { status: 'ratelimit', retryAfter };
    }

    if (!res.ok) {
      return { status: 'error', code: res.status };
    }

    const data = await res.json();
    return { status: data.taken ? 'taken' : 'available' };
  } finally {
    clearTimeout(timeout);
  }
}

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

function stripAnsi(str) {
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

function boxLine(content, innerWidth = 76) {
  const visibleLen = stripAnsi(content).length;
  const pad = Math.max(0, innerWidth - visibleLen);
  return `  ${C.brightCyan}║${C.reset}  ${content}${' '.repeat(pad)}${C.brightCyan}║${C.reset}`;
}

function twoCol(left, right, leftWidth = 38) {
  const pad = Math.max(1, leftWidth - stripAnsi(left).length);
  return `${left}${' '.repeat(pad)}${right}`;
}

function printMenu() {
  const W = 76;
  const borderTop = `  ${C.brightCyan}╔${'═'.repeat(W + 2)}╗${C.reset}`;
  const borderMid = `  ${C.brightCyan}╠${'═'.repeat(W + 2)}╣${C.reset}`;
  const borderBot = `  ${C.brightCyan}╚${'═'.repeat(W + 2)}╝${C.reset}`;

  console.clear();
  console.log(BANNER);
  console.log(borderTop);
  console.log(boxLine(`${C.bold}${C.white}Escolha o modo de busca:${C.reset}`, W));
  console.log(borderMid);
  console.log(boxLine(twoCol(`${C.brightRed}[0]${C.reset} ${C.white}Sair${C.reset}`, `${C.brightGreen}[5]${C.reset} ${C.white}4c${C.reset}  ${C.gray}- 4 caracteres${C.reset}`), W));
  console.log(boxLine(twoCol(`${C.brightGreen}[1]${C.reset} ${C.white}3l${C.reset}  ${C.gray}- 3 letras (ex: abc)${C.reset}`, `${C.brightGreen}[6]${C.reset} ${C.white}4n${C.reset}  ${C.gray}- 4 números (ex: 1234)${C.reset}`), W));
  console.log(boxLine(twoCol(`${C.brightGreen}[2]${C.reset} ${C.white}3c${C.reset}  ${C.gray}- 3 caracteres (a-z, 0-9, _)${C.reset}`, `${C.brightGreen}[7]${C.reset} ${C.white}pt${C.reset}  ${C.gray}- Nomes em Português${C.reset}`), W));
  console.log(boxLine(twoCol(`${C.brightGreen}[3]${C.reset} ${C.white}3n${C.reset}  ${C.gray}- 3 números (ex: 123)${C.reset}`, `${C.brightGreen}[8]${C.reset} ${C.white}en${C.reset}  ${C.gray}- Nomes em Inglês${C.reset}`), W));
  console.log(boxLine(twoCol(`${C.brightGreen}[4]${C.reset} ${C.white}4l${C.reset}  ${C.gray}- 4 letras (ex: abcd)${C.reset}`, `${C.brightGreen}[9]${C.reset} ${C.white}txt${C.reset} ${C.gray}- Carregar arquivo lista.txt${C.reset}`), W));
  console.log(borderBot + '\n');
}

async function waitWithCountdown(seconds) {
  for (let remaining = seconds; remaining > 0; remaining--) {
    if (stopRequested) return;
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    const fmt = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    process.stdout.write(`\r  ${C.brightYellow}[RATE LIMIT]${C.reset} Aguardando ${C.white}${fmt}${C.reset} para continuar... (Ctrl+C para parar) `);
    await sleep(1000);
  }
  process.stdout.write('\r' + ' '.repeat(80) + '\r');
}

async function runSearch(mode, count, delayMs) {
  stopRequested = false;
  const alreadyChecked = loadCheckedSet();
  let queue = [];

  if (mode === 'pt') {
    queue = PT_WORDS.filter((w) => !alreadyChecked.has(w)).sort(() => Math.random() - 0.5).slice(0, count);
  } else if (mode === 'en') {
    queue = EN_WORDS.filter((w) => !alreadyChecked.has(w)).sort(() => Math.random() - 0.5).slice(0, count);
  } else if (mode === 'txt') {
    if (!fs.existsSync(LIST_FILE)) {
      console.log(`  ${C.brightRed}[!] Arquivo lista.txt não encontrado em ${__dirname}${C.reset}`);
      return;
    }
    queue = fs
      .readFileSync(LIST_FILE, 'utf8')
      .split(/\r?\n/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s && !s.startsWith('#') && isValidDiscordUsername(s) && !alreadyChecked.has(s));
  } else {
    const seen = new Set();
    let guard = 0;
    while (seen.size < count && guard < count * 10) {
      guard++;
      const candidate = generateUsername(mode);
      if (!alreadyChecked.has(candidate)) {
        seen.add(candidate);
      }
    }
    queue = [...seen];
  }

  if (queue.length === 0) {
    console.log(`\n  ${C.brightYellow}[!] Nenhum username inédito para testar neste modo.${C.reset}\n`);
    return;
  }

  console.log(`\n  ${C.cyan}[*] Modo:${C.reset} ${C.bold}${mode}${C.reset} | ${C.cyan}Fila:${C.reset} ${queue.length} inéditos | ${C.cyan}Intervalo:${C.reset} ${delayMs}ms`);
  console.log(`  ${C.gray}[*] Disponíveis: ${OUTPUT_FILE}${C.reset}`);
  console.log(`  ${C.gray}[*] Histórico:   ${CHECKED_FILE} (${alreadyChecked.size} já verificados)${C.reset}\n`);

  let checked = 0;
  let available = 0;
  let taken = 0;
  let errors = 0;
  let rateLimits = 0;
  const startTime = Date.now();

  for (let i = 0; i < queue.length; i++) {
    if (stopRequested) break;
    const username = queue[i];
    const progress = `[${i + 1}/${queue.length}]`;

    try {
      const result = await checkDiscordUsername(username);

      if (result.status === 'ratelimit') {
        rateLimits++;
        const waitSec = Math.max(Math.ceil(result.retryAfter) + 1, 3600);
        await waitWithCountdown(waitSec);
        if (stopRequested) break;
        i--;
        continue;
      }

      checked++;
      fs.appendFileSync(CHECKED_FILE, `${username}\n`, 'utf8');

      if (result.status === 'available') {
        available++;
        console.log(`  ${C.gray}${progress}${C.reset} ${C.brightGreen}[DISPONÍVEL]${C.reset} ${C.bold}${C.white}@${username}${C.reset}`);
        fs.appendFileSync(OUTPUT_FILE, `${username}\n`, 'utf8');
      } else if (result.status === 'taken') {
        taken++;
        console.log(`  ${C.gray}${progress} [EM USO]     ${C.dim}@${username}${C.reset}`);
      } else {
        errors++;
        console.log(`  ${C.gray}${progress}${C.reset} ${C.brightRed}[ERRO ${result.code}]${C.reset}  @${username}`);
      }
    } catch (err) {
      errors++;
      const msg = err.name === 'AbortError' ? 'Timeout' : err.message;
      console.log(`  ${C.gray}${progress}${C.reset} ${C.brightRed}[ERRO REDE]${C.reset}  @${username} (${msg})`);
    }

    if (i < queue.length - 1 && !stopRequested) {
      await sleep(delayMs);
    }
  }

  const elapsedSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
  console.log(`\n  ${C.brightCyan}───────────────────────────────────────────────────────────────────────────${C.reset}`);
  console.log(`  ${C.white}Resumo (${elapsedSec}s):${C.reset} ${C.cyan}${checked} verificados${C.reset} | ${C.brightGreen}${available} disponíveis${C.reset} | ${C.gray}${taken} em uso${C.reset} | ${C.brightRed}${errors} erros${C.reset} | ${C.brightYellow}${rateLimits} rate limits${C.reset}`);
  console.log(`  ${C.brightCyan}───────────────────────────────────────────────────────────────────────────${C.reset}\n`);
}

async function typeText(text, delayMs = 20) {
  for (const ch of text) {
    process.stdout.write(ch);
    await sleep(delayMs);
  }
}

async function playWelcomeAnimation(rl) {
  console.clear();
  const lines = BANNER.trimEnd().split('\n');
  for (const line of lines) {
    console.log(line);
    await sleep(45);
  }
  console.log('');
  process.stdout.write(`  ${C.brightCyan}`);
  await typeText('Bem-vindo ao sweezy.user PRO — Discord Username Checker!', 20);
  console.log(C.reset);
  await ask(rl, `\n  ${C.brightGreen}Pressione ENTER para iniciar...${C.reset}`);
}

async function playTransitionAnimation() {
  const total = 20;
  console.log('');
  for (let i = 0; i <= total; i++) {
    const filled = '█'.repeat(i);
    const empty = '░'.repeat(total - i);
    const pct = Math.round((i / total) * 100);
    process.stdout.write(`\r  ${C.cyan}Carregando módulos... ${C.brightGreen}[${filled}${empty}]${C.reset} ${C.white}${pct}%${C.reset}`);
    await sleep(20);
  }
  await sleep(100);
}

async function main() {
  process.on('SIGINT', () => {
    if (!stopRequested) {
      stopRequested = true;
      console.log(`\n\n  ${C.brightYellow}[!] Interrompendo busca com segurança...${C.reset}`);
    } else {
      process.exit(0);
    }
  });

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  await playWelcomeAnimation(rl);
  await playTransitionAnimation();

  const modeMap = {
    '1': '3l', '3l': '3l',
    '2': '3c', '3c': '3c',
    '3': '3n', '3n': '3n',
    '4': '4l', '4l': '4l',
    '5': '4c', '4c': '4c',
    '6': '4n', '4n': '4n',
    '7': 'pt', 'pt': 'pt',
    '8': 'en', 'en': 'en',
    '9': 'txt', 'txt': 'txt',
  };

  while (true) {
    printMenu();
    const choice = (await ask(rl, `  ${C.brightGreen}sweezy.user>${C.reset} `)).trim().toLowerCase();

    if (choice === '0' || choice === 'sair' || choice === 'exit') {
      console.log(`\n  ${C.cyan}Até mais!${C.reset}\n`);
      break;
    }

    const mode = modeMap[choice];
    if (!mode) {
      console.log(`  ${C.brightRed}[!] Opção inválida.${C.reset}`);
      await sleep(900);
      continue;
    }

    let count = 1800;
    if (mode !== 'txt') {
      const countInput = (await ask(rl, `  ${C.cyan}Quantos usernames testar? (padrão 1800, máx 2000):${C.reset} `)).trim();
      if (countInput && !Number.isNaN(Number(countInput)) && Number(countInput) > 0) {
        count = Math.min(Number(countInput), 2000);
      }
    }

    const delayInput = (await ask(rl, `  ${C.cyan}Intervalo em ms entre cada check? (padrão 500, mín 100):${C.reset} `)).trim();
    const delayMs = delayInput && !Number.isNaN(Number(delayInput)) && Number(delayInput) >= 100
      ? Number(delayInput)
      : 500;

    await runSearch(mode, count, delayMs);
    await ask(rl, `  ${C.gray}Pressione ENTER para voltar ao menu...${C.reset}`);
  }

  rl.close();
}

main();
