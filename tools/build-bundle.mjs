// One file to double-click for Claude Desktop, and the entry for the MCP registry that points at it.
//   node tools/build-bundle.mjs <empty folder>   lays out what belongs in it; then: npx @anthropic-ai/mcpb pack <folder> anti-slop-design-pro.mcpb
//   node tools/build-bundle.mjs --entry anti-slop-design-pro.mcpb   writes server.json beside it, with the file's checksum
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url)), pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')), REPO = 'https://github.com/MrChartist/anti-slop-design-pr', [a, b] = process.argv.slice(2);
if (a === '--entry') {
  const sum = createHash('sha256').update(readFileSync(b)).digest('hex'), file = join(dirname(b), 'server.json');
  writeFileSync(file, `${JSON.stringify({ $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json', name: 'io.github.MrChartist/anti-slop-design-pro', title: 'On Purpose', description: 'Design direction, tested interface parts and checks for websites that do not look AI-made.', version: pkg.version, repository: { url: REPO, source: 'github' }, packages: [{ registryType: 'mcpb', identifier: `${REPO}/releases/download/v${pkg.version}/anti-slop-design-pro.mcpb`, fileSha256: sum, transport: { type: 'stdio' } }], remotes: [{ type: 'streamable-http', url: `${pkg.homepage.replace(/\/+$/, '')}/mcp` }] }, null, 2)}\n`); console.log(`wrote ${file}`);
} else {
  if (!a) throw new Error('Name an empty folder.'); mkdirSync(join(a, 'mcp'), { recursive: true });
  for (const f of ['mcp/stdio.bundle.mjs', 'skills/anti-slop-design-pro', 'LICENSE', 'NOTICE.md']) cpSync(join(root, f), join(a, f), { recursive: true }); cpSync(join(root, '.claude-plugin/icon.png'), join(a, 'icon.png'));
  writeFileSync(join(a, 'manifest.json'), `${JSON.stringify({ manifest_version: '0.3', name: pkg.name, display_name: 'On Purpose', version: pkg.version, description: 'Design direction, tested interface parts and checks for websites that do not look AI-made.', long_description: 'Asks who a page is for, shows who to study in that trade, deals design directions, gives working interface parts dressed in your colours, and checks what was built.', author: { name: 'Mr. Chartist', url: 'https://mrchartist.com' }, repository: { type: 'git', url: REPO }, homepage: REPO, icon: 'icon.png', license: 'MIT', keywords: ['design', 'ui', 'ux', 'components'], server: { type: 'node', entry_point: 'mcp/stdio.bundle.mjs', mcp_config: { command: 'node', args: ['${__dirname}/mcp/stdio.bundle.mjs'], env: {} } }, tools_generated: true, prompts_generated: true, compatibility: { platforms: ['darwin', 'win32', 'linux'], runtimes: { node: pkg.engines.node } } }, null, 2)}\n`); console.log(`laid out in ${a}`);
}
