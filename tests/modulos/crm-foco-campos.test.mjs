import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('campos do CRM integrado têm foco contínuo sem halo, inclusive ao renomear', async () => {
  const css = await readFile(new URL('../../public/crm-board/board.css', import.meta.url), 'utf8');
  const html = await readFile(new URL('../../public/crm-board/index.html', import.meta.url), 'utf8');
  const js = await readFile(new URL('../../public/crm-board/board.js', import.meta.url), 'utf8');
  const rule = css.slice(css.lastIndexOf('input:focus, input:focus-visible,'));
  assert.match(rule, /select:focus, select:focus-visible/);
  assert.match(rule, /textarea:focus, textarea:focus-visible/);
  assert.match(rule, /border-color:\s*var\(--primary\)/);
  assert.match(rule, /box-shadow:\s*none/);
  assert.match(rule, /outline:\s*2px solid var\(--primary\)/);
  assert.match(rule, /outline-offset:\s*-2px/);
  assert.match(html, /board\.css\?v=3\.3\.0\.\d+/);
  assert.match(js, /id="renameCRMName"/);
});
