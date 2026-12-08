import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Novo anúncio usa a rolagem da página com prévia centralizada e sem corte', () => {
 const read = name => readFileSync(`app/marketplaces/${name}`, 'utf8');
 const client = read('MarketplacesClient.tsx');
 const css = read('marketplaces.module.css');
 assert.match(client, /styles\.preparationPage.*aria-labelledby="new-listing-title"/);
 assert.doesNotMatch(client, /DetalhesRolaveis|preparationScroll/);
 for (const name of ['NewListing.tsx', 'MagaluListing.tsx']) {
  const source = read(name);
  assert.match(source, /styles\.preparationSummaryFloat/);
  assert.doesNotMatch(source, /usePreparationSummary|DetalhesRolaveis/);
 }
 assert.match(css, /\.preparationPage \.preparationSummaryFloat \{[^}]*position: static; height: auto;/);
 assert.match(css, /\.preparationPage \.preparationSummary \{[^}]*max-height: none; overflow: visible;/);
 assert.match(css, /\.preparationSummary \{[^}]*justify-self: center;/);
 const listing = read('NewListing.tsx');
 assert.match(listing, /<aside className=\{styles\.preparationSummary\}[\s\S]*?<\/aside>\s*<div className=\{styles\.preparationActions\}[^>]*>[\s\S]*?Fechar preparação[\s\S]*?Revalidar dados[\s\S]*?Publicar/);
 assert.match(css, /\.preparationSummaryFloat \{[^}]*position: sticky;[^}]*block-size: calc\(100dvh[^}]*justify-content: center;/);
 assert.match(css, /\.preparationSummary \{[^}]*min-block-size: 0;[^}]*overflow-y: auto;/);
 assert.match(css, /\.preparationActions \{ flex: 0 0 auto; \}/);
 assert.doesNotMatch(css, /\.preparationActions \{[^}]*position: fixed;/);
});
