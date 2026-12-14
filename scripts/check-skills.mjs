#!/usr/bin/env node

/**
 * Constructive Skills hygiene & drift guard.
 *
 * Usage:
 *   node scripts/check-skills.mjs
 *   node scripts/check-skills.mjs --cli-llms path/to/constructive-llms.json
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(REPO_ROOT, '.agents', 'skills');
const HEADLESS_SKILL_PATH = path.join(SKILLS_DIR, 'constructive-headless', 'SKILL.md');
const HEADLESS_MAX_LINES = 65;

const ROOT_DOCS = ['README.md', 'AGENTS.md', 'CLAUDE.md'];

const SCANNABLE_EXTENSIONS = new Set(['.md', '.json', '.mjs', '.js', '.ts', '.sh', '.yml', '.yaml']);
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', '.next']);

const BANNED_PATTERNS = [
  {
    id: 'dead-cli-auth-create-api-key',
    regex: /\bauth:create-api-key\b/,
    message: 'Dead pre-9.0 CLI command `auth:create-api-key` (use `constructive agent add` / `--read-only`).'
  },
  {
    id: 'unsafe-kill-9',
    regex: /\bkill\s+-9\b/,
    message: 'Unsafe unconditional `kill -9` instruction (inspect the port/PID and confirm or choose another port).'
  },
  {
    id: 'wildcard-skill-install',
    regex: /--skill\s+(?:['"]\*['"]|\*(?:\s|$))/,
    message: 'Wildcard `--skill \'*\'` install is banned (install targeted skills individually).'
  },
  {
    id: 'hardcoded-minio-secret',
    regex: /\bminioadmin\b/i,
    message: 'Hardcoded default MinIO credential (`minioadmin`) is banned (use `$S3_ACCESS_KEY` / `$S3_SECRET_KEY`).'
  },
  {
    id: 'dead-request-upload-url',
    regex: /\brequestUploadUrl\b/i,
    message: 'Dead `requestUploadUrl` mutation reference (use `uploadFile` / `upload<FilesType>` presigned upload flow).'
  },
  {
    id: 'public-resolve-route-claim',
    regex: /\bdb\.query\.resolveRoute\b|\bresolveRoute\s*\(/,
    message: 'Invalid public GraphQL `resolveRoute` claim (`resolve_route` moved to `*_private` and is not exposed on public GraphQL).'
  },
  {
    id: 'elevated-public-anon-role',
    regex: /\bAPI_ANON_ROLE\s*=\s*administrator\b|\banonRole\s*:\s*['"]administrator['"]/,
    message: 'Anonymous role must never be set to `administrator` (use `anonymous`).'
  }
];

function parseArgs(argv) {
  let cliLlmsPath = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log('Usage: node scripts/check-skills.mjs [--cli-llms <path-to-llms-json>]');
      process.exit(0);
    }
    if (arg === '--cli-llms') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        console.error('Error: --cli-llms requires a file path argument.');
        process.exit(2);
      }
      cliLlmsPath = next;
      i += 1;
    } else if (arg.startsWith('--cli-llms=')) {
      cliLlmsPath = arg.slice('--cli-llms='.length);
      if (!cliLlmsPath) {
        console.error('Error: --cli-llms= requires a non-empty file path.');
        process.exit(2);
      }
    } else {
      console.error(`Error: Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  return { cliLlmsPath };
}

function unquoteYaml(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * Minimal dependency-free YAML frontmatter parser for SKILL.md top-level keys.
 */
function parseFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { error: 'Missing opening YAML frontmatter delimiter (`---` on line 1).' };
  }
  const endIndex = normalized.indexOf('\n---', 4);
  if (endIndex === -1) {
    return { error: 'Missing closing YAML frontmatter delimiter (`---`).' };
  }
  const closingAfter = normalized.slice(endIndex + 4);
  if (closingAfter.length > 0 && !closingAfter.startsWith('\n')) {
    return { error: 'Closing frontmatter delimiter `---` must be on its own line.' };
  }

  const block = normalized.slice(4, endIndex);
  const lines = block.split('\n');
  const fields = {};

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\s/.test(line)) continue; // nested key (e.g. metadata.*)

    const match = /^([A-Za-z0-9_-]+)\s*:(.*)$/.exec(line);
    if (!match) continue;
    const key = match[1];
    const rest = match[2].trim();

    if (rest === '>' || rest === '|' || rest === '>-' || rest === '|-') {
      const folded = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1].trim() === '')) {
        i += 1;
        folded.push(lines[i].trim());
      }
      fields[key] = folded.join(' ').trim();
    } else if (rest === '') {
      // nested mapping or empty value
      fields[key] = '';
    } else {
      fields[key] = unquoteYaml(rest);
    }
  }

  return { fields };
}

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.isFile() && SCANNABLE_EXTENSIONS.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

function countLines(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  if (normalized.length === 0) return 0;
  const trimmed = normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized;
  return trimmed.split('\n').length;
}

function rel(filePath) {
  return path.relative(REPO_ROOT, filePath);
}

/**
 * Strip legacy/historical migration sections (e.g. `## Older cnc Commands`) before
 * validating current CLI command references against `--cli-llms`.
 */
function stripLegacySections(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const kept = [];
  let skipping = false;
  for (const line of lines) {
    if (/^##\s+/.test(line)) {
      skipping = /\b(older|legacy|what changed)\b/i.test(line);
    }
    if (!skipping) kept.push(line);
  }
  return kept.join('\n');
}

/**
 * Extract candidate CLI invocations (`constructive <words...>`) from markdown inline code
 * and fenced shell blocks.
 */
function extractCliReferences(markdown) {
  const cleaned = stripLegacySections(markdown);
  const refs = [];
  const lines = cleaned.split('\n');
  let inFence = false;
  let fenceLang = '';

  const scanLine = (text, lineNo) => {
    // Match `constructive ...` or `cnc ...`
    const pattern = /(?:^|[\s`(|;&])(?:constructive|cnc)\s+([a-z0-9][a-z0-9:-]*(?:\s+[a-z0-9][a-z0-9:-]*){0,2})/g;
    let m;
    while ((m = pattern.exec(text)) !== null) {
      const tokens = m[1].trim().split(/\s+/);
      refs.push({ tokens, line: lineNo, raw: m[0].trim() });
    }
  };

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    const fenceMatch = /^```(\S*)/.exec(line.trim());
    if (fenceMatch) {
      if (!inFence) {
        inFence = true;
        fenceLang = fenceMatch[1].toLowerCase();
      } else {
        inFence = false;
        fenceLang = '';
      }
      continue;
    }

    if (inFence) {
      if (!fenceLang || fenceLang === 'bash' || fenceLang === 'sh' || fenceLang === 'shell' || fenceLang === 'zsh') {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        scanLine(trimmed, idx + 1);
      }
    } else {
      // Scan backticked inline code spans
      const codeSpans = line.matchAll(/`([^`]+)`/g);
      for (const span of codeSpans) {
        scanLine(span[1], idx + 1);
      }
    }
  }

  return refs;
}

function validateCliLlms(llmsPath, errors) {
  const resolved = path.resolve(process.cwd(), llmsPath);
  if (!existsSync(resolved)) {
    errors.push(`[cli-llms] Manifest file not found: ${resolved}`);
    return { checkedCommands: 0, checkedPlanes: 0 };
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(resolved, 'utf8'));
  } catch (err) {
    errors.push(`[cli-llms] Failed to parse JSON from ${resolved}: ${err.message}`);
    return { checkedCommands: 0, checkedPlanes: 0 };
  }

  if (!Array.isArray(manifest?.commands) || manifest.commands.length === 0) {
    errors.push(`[cli-llms] Invalid manifest in ${resolved}: missing non-empty \`commands\` array.`);
    return { checkedCommands: 0, checkedPlanes: 0 };
  }

  const commandNames = new Set(manifest.commands.map((c) => c.name).filter(Boolean));
  // Built-in help command & group names
  const validGroups = new Set(['help']);
  for (const name of commandNames) {
    const parts = name.split(' ');
    for (let i = 1; i < parts.length; i += 1) {
      validGroups.add(parts.slice(0, i).join(' '));
    }
  }
  // Commands explicitly cited in manifest.notes (e.g. `constructive org`)
  const notesText = Array.isArray(manifest.notes) ? manifest.notes.join('\n') : '';
  for (const m of notesText.matchAll(/\bconstructive\s+([a-z][a-z0-9-]*)\b/g)) {
    commandNames.add(m[1]);
  }

  const cliDocs = [
    HEADLESS_SKILL_PATH,
    path.join(SKILLS_DIR, 'constructive-platform', 'references', 'cnc-cli.md')
  ].filter((p) => existsSync(p));

  let checkedCommands = 0;

  for (const docPath of cliDocs) {
    const content = readFileSync(docPath, 'utf8');
    const refs = extractCliReferences(content);
    for (const ref of refs) {
      // Skip generated ORM colon commands
      if (ref.tokens[0].includes(':')) continue;
      const t1 = ref.tokens[0];
      const t2 = ref.tokens.length >= 2 ? ref.tokens.slice(0, 2).join(' ') : null;
      const t3 = ref.tokens.length >= 3 ? ref.tokens.slice(0, 3).join(' ') : null;

      // Exact command match (preferring longest command prefix), or bare group name with no subcommand word
      const matched =
        (t3 !== null && commandNames.has(t3)) ||
        (t2 !== null && commandNames.has(t2)) ||
        commandNames.has(t1) ||
        (ref.tokens.length === 1 && validGroups.has(t1)) ||
        (ref.tokens.length === 2 && t2 !== null && validGroups.has(t2));

      checkedCommands += 1;
      if (!matched) {
        errors.push(
          `[cli-llms] ${rel(docPath)}:${ref.line}: unrecognized CLI command "${ref.tokens.join(' ')}" (not in ${path.basename(resolved)}).`
        );
      }
    }
  }

  // Also validate documented --plane values AND full plane coverage against `api query` plane enum
  let checkedPlanes = 0;
  const apiQuery = manifest.commands.find((c) => c.name === 'api query');
  const planeEnum = apiQuery?.input?.properties?.plane?.enum;
  if (Array.isArray(planeEnum) && planeEnum.length > 0) {
    const validPlanes = new Set(planeEnum);
    for (const docPath of cliDocs) {
      const content = readFileSync(docPath, 'utf8');
      const stripped = stripLegacySections(content);
      const lines = stripped.split('\n');
      for (let i = 0; i < lines.length; i += 1) {
        for (const m of lines[i].matchAll(/--plane\s+([a-z][a-z0-9-]*)/g)) {
          const plane = m[1];
          checkedPlanes += 1;
          if (!validPlanes.has(plane)) {
            errors.push(
              `[cli-llms] ${rel(docPath)}:${i + 1}: unknown --plane value "${plane}" (valid: ${[...validPlanes].join(', ')}).`
            );
          }
        }
      }
      // Ensure every plane in the CLI enum is documented in cnc-cli.md and constructive-headless/SKILL.md
      for (const plane of validPlanes) {
        checkedPlanes += 1;
        const planeRegex = new RegExp(`\`${plane}\``);
        if (!planeRegex.test(stripped)) {
          errors.push(
            `[cli-llms] ${rel(docPath)}: missing documented plane \`${plane}\` from ${path.basename(resolved)}.`
          );
        }
      }
    }
  }

  return { checkedCommands, checkedPlanes };
}

function main() {
  const { cliLlmsPath } = parseArgs(process.argv.slice(2));
  const errors = [];

  if (!existsSync(SKILLS_DIR)) {
    console.error(`Error: Skills directory not found at ${SKILLS_DIR}`);
    process.exit(1);
  }

  // 1. Validate every .agents/skills/*/SKILL.md frontmatter
  const skillDirs = readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  for (const dirName of skillDirs) {
    const skillFile = path.join(SKILLS_DIR, dirName, 'SKILL.md');
    if (!existsSync(skillFile)) {
      errors.push(`[frontmatter] ${rel(path.join(SKILLS_DIR, dirName))}: missing SKILL.md.`);
      continue;
    }

    const content = readFileSync(skillFile, 'utf8');
    const parsed = parseFrontmatter(content);
    if (parsed.error) {
      errors.push(`[frontmatter] ${rel(skillFile)}: ${parsed.error}`);
      continue;
    }

    const { name, description } = parsed.fields;
    if (!name) {
      errors.push(`[frontmatter] ${rel(skillFile)}: missing required \`name\` field.`);
    } else {
      if (name !== dirName) {
        errors.push(`[frontmatter] ${rel(skillFile)}: \`name\` ("${name}") does not match directory name ("${dirName}").`);
      }
      if (name.length > 64) {
        errors.push(`[frontmatter] ${rel(skillFile)}: \`name\` exceeds 64 characters (${name.length}).`);
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
        errors.push(`[frontmatter] ${rel(skillFile)}: \`name\` ("${name}") must be lowercase alphanumeric kebab-case.`);
      }
    }

    if (!description) {
      errors.push(`[frontmatter] ${rel(skillFile)}: missing required \`description\` field.`);
    } else if (description.length > 1024) {
      errors.push(`[frontmatter] ${rel(skillFile)}: \`description\` exceeds 1024 characters (${description.length}).`);
    }
  }

  // 2. Check constructive-headless/SKILL.md stays <= 65 lines
  let headlessLines = 0;
  if (!existsSync(HEADLESS_SKILL_PATH)) {
    errors.push(`[size] Missing ${rel(HEADLESS_SKILL_PATH)}.`);
  } else {
    headlessLines = countLines(readFileSync(HEADLESS_SKILL_PATH, 'utf8'));
    if (headlessLines > HEADLESS_MAX_LINES) {
      errors.push(
        `[size] ${rel(HEADLESS_SKILL_PATH)} has ${headlessLines} lines (max ${HEADLESS_MAX_LINES} lines). Keep it concise.`
      );
    }
  }

  // 3. Scan all skill files + root onboarding docs for banned patterns
  const filesToScan = walkFiles(SKILLS_DIR);
  for (const doc of ROOT_DOCS) {
    const full = path.join(REPO_ROOT, doc);
    if (existsSync(full) && statSync(full).isFile()) {
      filesToScan.push(full);
    }
  }

  for (const filePath of filesToScan) {
    const content = readFileSync(filePath, 'utf8');
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const rule of BANNED_PATTERNS) {
        if (rule.regex.test(line)) {
          errors.push(`[${rule.id}] ${rel(filePath)}:${i + 1}: ${rule.message}`);
        }
      }
    }
  }

  // 4. Optional --cli-llms check
  let llmsSummary = null;
  if (cliLlmsPath) {
    llmsSummary = validateCliLlms(cliLlmsPath, errors);
  }

  if (errors.length > 0) {
    console.error(`Skill hygiene check failed with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const parts = [
    `${skillDirs.length} skills validated`,
    `${filesToScan.length} files scanned`,
    `constructive-headless/SKILL.md: ${headlessLines}/${HEADLESS_MAX_LINES} lines`
  ];
  if (llmsSummary) {
    parts.push(`--cli-llms: ${llmsSummary.checkedCommands} command ref(s), ${llmsSummary.checkedPlanes} plane ref(s) verified`);
  }
  console.log(`OK: ${parts.join(' | ')}`);
}

main();
