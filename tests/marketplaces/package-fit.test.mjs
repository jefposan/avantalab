import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSavedPackage, packageFitWarning, packageDimensionsText } from '../../app/modules/marketplaces/publication-shipping.ts';

const kian = [
  { id: 'HEIGHT', value: '22,5 cm' },
  { id: 'WIDTH', value: '195 mm' },
  { id: 'LENGTH', value: '13.5 cm' },
];
const box = { height: 23.1, width: 14.2, length: 19.8, weightKg: 1 };

test('a caixa oficial do Kian comporta o produto girado e mantém os eixos no envio', () => {
  assert.equal(packageFitWarning(kian, box), '');
  assert.equal(packageDimensionsText(box), '24x15x20,1000');
  assert.deepEqual(box, { height: 23.1, width: 14.2, length: 19.8, weightKg: 1 });
});

test('a rotação não dispensa altura, nem aceita uma base insuficiente ou sem referência de ambos os lados', () => {
  assert.match(packageFitWarning(kian, { ...box, height: 22 }), /Altura: 23 cm ou mais/);
  assert.match(packageFitWarning(kian, { ...box, length: 18 }), /Largura: 20 cm ou mais/);
  assert.match(checkSavedPackage([...kian, { id: 'SELLER_PACKAGE_WIDTH', value: '14 cm' }]), /Largura: 20 cm ou mais/);
  assert.equal(checkSavedPackage(kian), '');
});
