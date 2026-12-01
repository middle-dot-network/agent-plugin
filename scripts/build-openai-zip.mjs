#!/usr/bin/env node
/**
 * Builds a clean, submission-ready OpenAI (ChatGPT & Codex) Agent Plugins 1.0.0
 * ZIP package from this multi-platform repository.
 *
 * Output default: dist/middle-network-openai-plugin.zip
 * Usage: node scripts/build-openai-zip.mjs [--out path/to/output.zip]
 */

import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
  let outPath = path.join(repoRoot, 'dist', 'middle-network-openai-plugin.zip');
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--out' && argv[i + 1]) {
      outPath = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return { outPath };
}

// Standard IEEE 802.3 CRC-32 table
const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  // Fixed DOS timestamp (2026-01-01 00:00:00) for deterministic builds
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const crc = crc32(data);
    const compressed = deflateRawSync(data, { level: 9 });
    const useStore = compressed.length >= data.length;
    const method = useStore ? 0 : 8;
    const body = useStore ? data : compressed;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // Local file header signature
    localHeader.writeUInt16LE(20, 4); // Version needed to extract (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(body.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // Extra field length

    localParts.push(localHeader, nameBuf, body);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // Central directory signature
    centralHeader.writeUInt16LE((3 << 8) | 20, 4); // Version made by (Unix, 2.0)
    centralHeader.writeUInt16LE(20, 6); // Version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 filename flag
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(body.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // Extra length
    centralHeader.writeUInt16LE(0, 32); // Comment length
    centralHeader.writeUInt16LE(0, 34); // Disk number
    centralHeader.writeUInt16LE(0, 36); // Internal attributes
    centralHeader.writeUInt32LE((0o100644 << 16) >>> 0, 38); // External attributes (-rw-r--r--)
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + body.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // End of central directory signature
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

function validateBeforePackaging() {
  const manifest = JSON.parse(readFileSync(path.join(repoRoot, 'plugin.json'), 'utf8'));
  assert.equal(manifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.match(manifest.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(manifest.name.length <= 64);

  const openai = manifest.extensions?.['com.openai'];
  assert.ok(openai?.interface, 'Missing extensions["com.openai"].interface in plugin.json');
  const ui = openai.interface;
  assert.ok(ui.displayName.length <= 30, 'displayName exceeds 30 characters');
  assert.ok(ui.shortDescription.length <= 30, 'shortDescription exceeds 30 characters');
  assert.ok(ui.longDescription.length <= 4000, 'longDescription exceeds 4000 characters');
  assert.ok(ui.developerName.length <= 80, 'developerName exceeds 80 characters');
  assert.ok(Array.isArray(ui.defaultPrompt) && ui.defaultPrompt.length <= 3);
  for (const prompt of ui.defaultPrompt) {
    assert.ok(prompt.length <= 128, `defaultPrompt exceeds 128 characters: ${prompt}`);
  }
  for (const field of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
    assert.match(ui[field] ?? '', /^https:\/\//, `${field} must be an HTTPS URL`);
  }

  const mcp = JSON.parse(readFileSync(path.join(repoRoot, 'mcp.json'), 'utf8'));
  assert.equal(mcp.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
  const servers = Object.entries(mcp.mcpServers ?? {});
  assert.equal(servers.length, 1, 'Public OpenAI plugin submission expects one MCP server');
  const [, server] = servers[0];
  assert.equal(server.type, 'streamable-http');
  assert.match(server.url, /^https:\/\//);
  assert.equal(server.headers, undefined, 'Public OpenAI submission rejects nonempty server headers');

  return { manifest, ui };
}

function collectFiles(ui) {
  const relPaths = new Set(['plugin.json', 'mcp.json', 'README.md', 'LICENSE.md']);

  for (const iconKey of ['composerIcon', 'composerIconDark', 'logo', 'logoDark']) {
    const val = ui[iconKey];
    if (!val) continue;
    assert.ok(val.startsWith('./'), `${iconKey} must be ./-prefixed relative path`);
    const normalized = val.slice(2);
    assert.ok(!normalized.includes('..'), `${iconKey} must stay inside plugin root`);
    relPaths.add(normalized);
  }

  const skillsDir = path.join(repoRoot, 'skills');
  for (const skillName of readdirSync(skillsDir).sort()) {
    const skillFolder = path.join(skillsDir, skillName);
    if (!statSync(skillFolder).isDirectory()) continue;
    const walk = (dir, prefix) => {
      for (const entry of readdirSync(dir).sort()) {
        const full = path.join(dir, entry);
        const rel = `${prefix}/${entry}`;
        if (statSync(full).isDirectory()) walk(full, rel);
        else relPaths.add(rel);
      }
    };
    walk(skillFolder, `skills/${skillName}`);
  }

  return [...relPaths].sort().map((rel) => {
    const full = path.join(repoRoot, rel);
    return {
      name: rel.replace(/\\/g, '/'),
      data: readFileSync(full),
    };
  });
}

const { outPath } = parseArgs(process.argv.slice(2));
const { ui } = validateBeforePackaging();
const entries = collectFiles(ui);
const zipBuffer = createZip(entries);

mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, zipBuffer);

console.log(`Built ${path.relative(repoRoot, outPath)} (${zipBuffer.length} bytes, ${entries.length} files):`);
for (const entry of entries) {
  console.log(`  - ${entry.name} (${entry.data.length} bytes)`);
}
