import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSavedPackage, orientCatalogPackage, packageFitWarning } from '../../app/modules/marketplaces/publication-shipping.ts';

const kian = [
  { id: 'HEIGHT', value: '22,5 cm' },
  { id: 'WIDTH', value: '195 mm' },
  { id: 'LENGTH', value: '13.5 cm' },
];
const box = { height: 23, width: 14, length: 20, weightKg: 1 };

test('corrige a orientação quando a troca de eixos comporta as duas medidas do produto', () => {
  const corrected = orientCatalogPackage(box, kian);
  assert.deepEqual(corrected, { height: 23, width: 20, length: 14, weightKg: 1 });
  assert.equal(packageFitWarning(kian, corrected), '');
  assert.equal(box.width, 14);
});

test('avisa o menor inteiro da ficha sem inventar medidas ou mínimos do marketplace', () => {
  assert.match(checkSavedPackage([...kian, { id: 'SELLER_PACKAGE_WIDTH', value: '14 cm' }]), /Largura: 20 cm ou mais/);
  assert.equal(orientCatalogPackage({ ...box, length: 18 }, kian).width, 14);
  assert.equal(orientCatalogPackage(box, [kian[0], kian[1]]), box);
  assert.equal(checkSavedPackage(kian), '');
});
