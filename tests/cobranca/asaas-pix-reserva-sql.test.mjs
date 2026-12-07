import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createReservationsFixture } from '../../app/modules/marketplaces/dev/reservations-fixture.ts';

test('agendador devolve uma vez o Pix sem cliente e preserva a reserva que pode ter cobrança', async () => {
  const fixture = await createReservationsFixture();
  const { db, company, product, actor, offline } = fixture;
  try {
    const migracoes = [
      '20261207210000_ofertas_pix_asaas',
      '20261207213000_ofertas_pix_asaas_cancelamento',
      '20261207220000_ofertas_pix_asaas_contas',
      '20261207223000_ofertas_pix_asaas_fila',
      '20261207224000_ofertas_asaas_cartao',
      '20261207225000_ofertas_asaas_ambientes',
      '20261207230000_ofertas_checkout_publico_asaas',
      '20261207231000_ofertas_pix_reserva_sem_cliente',
    ];
    for (const nome of migracoes) {
      await db.exec(await readFile(new URL(`../../supabase/migrations/${nome}.sql`, import.meta.url), 'utf8'));
    }
    const id = crypto.randomUUID();
    const outro = crypto.randomUUID();
    const carteira = crypto.randomUUID();
    const reservar = pedido => db.query(
      "select ofertas_reservar_checkout_publico($1,$2,$3,$4,$5,'cliente_pix_pendente',100,'PIX',$6,$7,'saldao')",
      [pedido, company, product, offline, actor, carteira, 'a'.repeat(64)],
    );
    const liberar = async pedido => (await db.query(
      'select ofertas_liberar_pix_sem_cliente($1,$2) as liberada', [company, pedido],
    )).rows[0].liberada;
    const saldo = async () => (await fixture.balances()).find(estoque => estoque.id === offline).quantity;
    await reservar(id);
    await reservar(outro);
    assert.equal(await saldo(), 6);
    assert.equal(await liberar(id), false);
    await db.query("update ofertas_pix_asaas set criado_em=now()-interval '11 minutes'");
    await db.query("select ofertas_vincular_cliente_pix_publico($1,'cus_teste')", [outro]);
    assert.equal(await liberar(outro), false);
    assert.equal(await liberar(id), true);
    assert.equal(await liberar(id), false);
    assert.equal(await saldo(), 7);
    await assert.rejects(db.query("select ofertas_vincular_cliente_pix_publico($1,'cus_teste')", [id]), /divergente/);
  } finally {
    await db.close();
  }
});
