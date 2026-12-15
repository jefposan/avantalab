// O contador mantém o maior número atribuído. Só a última reserva liberada
// pode voltar à fila, desde que ninguém tenha avançado a mesma sequência.
export function releasedTailNumberSql(numberReservations, numberVoids) {
  return `(
    select r.number from ${numberReservations} r
    where (r.company_id,r.establishment_id,r.document_type,r.environment,r.series) =
          (s.company_id,s.establishment_id,s.document_type,s.environment,s.series)
      and r.status='released' and r.number=s.last_reserved_number and s.next_number=r.number+1
      and not exists (
        select 1 from ${numberReservations} occupied
        where (occupied.company_id,occupied.establishment_id,occupied.document_type,occupied.environment,occupied.series) =
              (r.company_id,r.establishment_id,r.document_type,r.environment,r.series)
          and occupied.number>=r.number and occupied.status<>'released'
      )
      and not exists (
        select 1 from ${numberVoids} v
        where (v.company_id,v.establishment_id,v.document_type,v.environment,v.series) =
              (r.company_id,r.establishment_id,r.document_type,r.environment,r.series)
          and v.status<>'rejected' and r.number between v.start_number and v.end_number
      )
    limit 1
  )`;
}

export function fiscalSequenceCandidateSql({ numberReservations, numberVoids, emissions }) {
  return `(
    select case when available.released_tail > occupied.highest then available.released_tail
      else greatest(s.next_number, s.last_reserved_number + 1, occupied.highest + 1)
    end
    from lateral (
      select greatest(
        coalesce((select max(r.number) from ${numberReservations} r
          where (r.company_id,r.establishment_id,r.document_type,r.environment,r.series) =
                (s.company_id,s.establishment_id,s.document_type,s.environment,s.series) and r.status <> 'released'), 0),
        coalesce((select max(e.number) from ${emissions} e
          where (e.company_id,e.establishment_id,e.document_type,e.environment,e.series) =
                (s.company_id,s.establishment_id,s.document_type,s.environment,s.series) and e.number is not null), 0)
      ) as highest
    ) occupied
    cross join lateral (select ${releasedTailNumberSql(numberReservations, numberVoids)} as released_tail) available
  )`;
}

// Cláusula décima quarta, § 6º, do Ajuste SINIEF 07/05 (Ajuste 40/26).
const exemptIssuerStates = new Set(['AC', 'BA', 'SP']);
const exemptionStartsOn = '2026-11-01';
const issuerTimeZones = {
  AC: 'America/Rio_Branco', AM: 'America/Manaus', MS: 'America/Campo_Grande',
  MT: 'America/Cuiaba', RO: 'America/Porto_Velho', RR: 'America/Boa_Vista',
};

export async function listReleasedFiscalGaps(client, { companyId, establishmentId, issuerUf }) {
  const uf = String(issuerUf || '').trim().toUpperCase();
  const zone = issuerTimeZones[uf] || 'America/Sao_Paulo';
  const { rows } = await client.query(`
    select distinct r.series, r.number, later.gap_date::text as "gapDate",
      (date_trunc('month',later.gap_date)+interval '1 month 9 days')::date::text as "dueDate",
      coalesce(v.protocol_number,'') as protocol
    from fiscal_private.number_reservations r
    join lateral (
      select (min(e.authorized_at) at time zone $3)::date as gap_date
      from fiscal_private.emissions e
      where (e.company_id,e.establishment_id,e.document_type,e.environment,e.series) =
            (r.company_id,r.establishment_id,r.document_type,r.environment,r.series)
        and e.number>r.number and e.authorized_at is not null
    ) later on later.gap_date is not null
    left join lateral (
      select v.protocol_number from fiscal_private.number_voids v
      where (v.company_id,v.establishment_id,v.document_type,v.environment,v.series) =
            (r.company_id,r.establishment_id,r.document_type,r.environment,r.series)
        and r.number between v.start_number and v.end_number and v.status='confirmed'
      order by v.updated_at desc limit 1
    ) v on true
    where r.company_id=$1 and r.establishment_id=$2 and r.document_type='nfe'
      and r.environment='producao' and r.status='released'
      and not exists (
        select 1 from fiscal_private.number_reservations used
        where (used.company_id,used.establishment_id,used.document_type,used.environment,used.series,used.number) =
              (r.company_id,r.establishment_id,r.document_type,r.environment,r.series,r.number)
          and used.status in ('reserved','authorized')
      )
    order by "gapDate" desc,r.series,r.number
  `, [companyId, establishmentId, zone]);
  return rows.map(({ series, number, gapDate, dueDate, protocol }) => {
    const status = protocol ? 'confirmed' : exemptIssuerStates.has(uf) && gapDate >= exemptionStartsOn ? 'exempt' : 'pending';
    return { series, number, gapDate, dueDate: status === 'pending' ? dueDate : null, status, protocol };
  });
}
