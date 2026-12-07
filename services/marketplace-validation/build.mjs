import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const output = process.argv[2];
if (!output) throw new Error('Informe um diretório isolado para o pacote.');
const root = await realpath(resolve(import.meta.dirname, '../..'));
const destination = resolve(output);
await mkdir(destination, { recursive: true });
const packagePath = await realpath(destination);
if (packagePath === root || packagePath.startsWith(root + '/')) {
  throw new Error('O pacote do módulo precisa ficar fora do checkout.');
}
const require = createRequire(import.meta.url);
const { build } = require(process.env.MARKETPLACE_ESBUILD || 'esbuild');

await build({
  absWorkingDir: root,
  entryPoints: [fileURLToPath(new URL('./handler.ts', import.meta.url))],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  outfile: resolve(packagePath, 'lib/validation.cjs'),
  tsconfig: resolve(root, 'tsconfig.json'),
  plugins: [{
    name: 'server-entry',
    setup(builder) {
      builder.onResolve({ filter: /^server-only$/ }, () => ({ path: 'server-only', namespace: 'server-entry' }));
      builder.onLoad({ filter: /.*/, namespace: 'server-entry' }, () => ({ contents: '' }));
    },
  }],
});

const entry = resolve(packagePath, 'api/validate.mjs');
await mkdir(dirname(entry), { recursive: true });
await writeFile(entry, "import validation from '../lib/validation.cjs';\nexport const GET = validation.GET;\nexport const POST = validation.POST;\n");
await writeFile(resolve(packagePath, 'package.json'), JSON.stringify({
  name: 'avanta-marketplace-validation', private: true, engines: { node: '22.x' },
}, null, 2) + '\n');
await writeFile(resolve(packagePath, 'vercel.json'), JSON.stringify({
  git: { deploymentEnabled: false }, functions: { 'api/validate.mjs': { maxDuration: 60 } },
}, null, 2) + '\n');
