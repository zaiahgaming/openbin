import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const JS_DIRS = ['src', 'api', 'public', 'tests', 'scripts'];
const ROOT_JS_FILES = ['mcp-server.mjs', 'server.mjs'];
const JSON_FILES = ['package.json', 'vercel.json'];

const MIN_COUNTS = {
  screens: 60,
  flows: 18,
  sections: 28,
};

let errors = 0;
let warnings = 0;

function logOk(msg) {
  console.log(`  OK   ${msg}`);
}

function logWarn(msg) {
  warnings++;
  console.warn(`  WARN ${msg}`);
}

function logFail(msg) {
  errors++;
  console.error(`  FAIL ${msg}`);
}

function walkJsFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      walkJsFiles(fullPath, results);
    } else if (entry.isFile() && /\.(mjs|js)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

console.log('OpenBin integrity check\n');

// 1. Validate JSON config files
console.log('[1/3] Checking JSON files...');
for (const rel of JSON_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    logFail(`${rel} is missing`);
    continue;
  }
  try {
    JSON.parse(fs.readFileSync(full, 'utf8'));
    logOk(rel);
  } catch (err) {
    logFail(`${rel} invalid JSON: ${err.message}`);
  }
}

// 2. Syntax-check JS/MJS files via `node --check`
console.log('\n[2/3] Checking JavaScript syntax...');
const jsFiles = [];
for (const dir of JS_DIRS) {
  walkJsFiles(path.join(ROOT, dir), jsFiles);
}
for (const file of ROOT_JS_FILES) {
  const full = path.join(ROOT, file);
  if (fs.existsSync(full)) {
    jsFiles.push(full);
  } else {
    logWarn(`${file} not found yet (skipped)`);
  }
}

for (const filePath of jsFiles.sort()) {
  const rel = path.relative(ROOT, filePath);
  try {
    execFileSync(process.execPath, ['--check', filePath], { stdio: 'pipe' });
    logOk(rel);
  } catch (err) {
    const stderr = err.stderr ? err.stderr.toString().trim() : err.message;
    logFail(`${rel}\n${stderr}`);
  }
}

// 3. Validate catalog counts and unique IDs
console.log('\n[3/3] Checking catalog integrity...');

async function tryImport(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  try {
    return await import(pathToFileURL(full).href);
  } catch (err) {
    logWarn(`Could not import ${relPath}: ${err.message}`);
    return null;
  }
}

const catalogMod =
  (await tryImport('src/data/catalog.js')) ||
  (await tryImport('src/data/index.js'));

const screensMod = catalogMod || (await tryImport('src/data/screens.js'));
const flowsMod = catalogMod || (await tryImport('src/data/flows.js'));
const sectionsMod = catalogMod || (await tryImport('src/data/sections.js'));

const screens = screensMod?.SCREENS || screensMod?.screens || null;
const flows = flowsMod?.FLOWS || flowsMod?.flows || null;
const sections = sectionsMod?.SECTIONS || sectionsMod?.sections || null;

if (!screens && !flows && !sections) {
  logWarn('Catalog data modules not found yet (skipped count/ID checks)');
} else {
  const seenIds = new Map();
  const buckets = [
    ['screens', screens, MIN_COUNTS.screens],
    ['flows', flows, MIN_COUNTS.flows],
    ['sections', sections, MIN_COUNTS.sections],
  ];

  for (const [label, list, minCount] of buckets) {
    if (!Array.isArray(list)) {
      logWarn(`${label}: array export not found`);
      continue;
    }

    if (list.length < minCount) {
      logFail(`${label}: expected >= ${minCount}, found ${list.length}`);
    } else {
      logOk(`${label}: ${list.length} items (min ${minCount})`);
    }

    let dupes = 0;
    let missingId = 0;
    for (const item of list) {
      if (!item || typeof item.id !== 'string' || !item.id.trim()) {
        missingId++;
        continue;
      }
      if (seenIds.has(item.id)) {
        dupes++;
        logFail(`Duplicate id "${item.id}" in ${label} (already seen in ${seenIds.get(item.id)})`);
      } else {
        seenIds.set(item.id, label);
      }
    }

    if (missingId > 0) {
      logFail(`${label}: ${missingId} item(s) missing valid id`);
    } else if (dupes === 0) {
      logOk(`${label}: all IDs present and unique`);
    }
  }
}

console.log(`\nSummary: ${errors} error(s), ${warnings} warning(s)`);
if (errors > 0) {
  process.exit(1);
}
