import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregateSalesReport, aggregateSalesReportWithPreviousDecember, reportMonthVariation, reportPeriod, reportTotal, toggleReportMonth } from '../../app/modules/marketplaces/sales-report.ts';
const line=(overrides={})=>({date:'2026-10-10T12:00:00Z',provider:'mercado_livre',accountId:'a',warehouseId:'unassigned',gross:12345,units:2,status:'paid',currency:'BRL',...overrides});
const filters={provider:'',accountId:'',warehouseId:''};
test('agrega em centavos e não duplica o total entre meses',()=>{
 const months=aggregateSalesReport([line(),line({gross:55,date:'2026-09-20'})],2026,filters);
 assert.equal(months.length,12);assert.equal(months[9].gross,12345);assert.equal(months[8].gross,55);
 assert.deepEqual(reportTotal(months),{month:0,gross:12400,orders:2,units:4,missingGross:0,pendingCosts:2});
});
test('exclui canceladas, devolvidas, pagamentos pendentes, outra moeda e ano',()=>{
 const rows=['cancelled','partially_refunded','payment_required','payment_in_process','partially_paid','invalid'].map(status=>line({status}));
 rows.push(line({currency:'USD'}),line({date:'2025-01-01'}),line({status:'confirmed'}));
 assert.equal(reportTotal(aggregateSalesReport(rows,2026,filters)).orders,0);
});
test('separa origem histórica desconhecida e estoque real das vendas diretas',()=>{
 const rows=[line(),line({provider:'direct',accountId:'',warehouseId:'stock-a',status:'confirmed',gross:300})];
 assert.equal(reportTotal(aggregateSalesReport(rows,2026,{...filters,warehouseId:'stock-a'})).gross,300);
 assert.equal(reportTotal(aggregateSalesReport(rows,2026,{...filters,warehouseId:'unassigned'})).gross,12345);
 assert.equal(reportTotal(aggregateSalesReport(rows,2026,{...filters,provider:'direct'})).orders,1);
 assert.equal(reportTotal(aggregateSalesReport(rows,2026,{...filters,accountId:'a'})).orders,1);
});
test('custos ausentes permanecem pendentes e bruto ausente não se torna zero confirmado',()=>{
 const total=reportTotal(aggregateSalesReport([line({gross:null}),line({gross:0})],2026,filters));
 assert.equal(total.gross,0);assert.equal(total.missingGross,1);assert.equal(total.pendingCosts,2);
});
test('competência usa São Paulo, incluindo virada do mês/ano; data civil direta não desloca',()=>{
 assert.deepEqual(reportPeriod('2026-01-01T01:00:00Z'),{year:2025,month:12});
 assert.deepEqual(reportPeriod('2026-11-01T02:00:00Z'),{year:2026,month:10});
 assert.deepEqual(reportPeriod('2026-01-01'),{year:2026,month:1});
 assert.equal(reportPeriod('2026-02-30'),null);assert.equal(reportPeriod('invalid'),null);
});
test('mês alterna composição e retorno ao acumulado anual',()=>{
 assert.equal(toggleReportMonth(null,10),10);assert.equal(toggleReportMonth(10,9),9);assert.equal(toggleReportMonth(10,10),null);
});
test('a faixa mostra por padrão o último mês com vendas e acompanha a seleção',()=>{
 const rows=[line({date:'2026-11-01',gross:4377298}),line({date:'2026-12-01',gross:4847385})];
 const report={year:2026,...aggregateSalesReportWithPreviousDecember(rows,2026,filters)};
 const latest=reportMonthVariation(report,null);
 assert.equal(latest.current.month,12);
 assert.equal(latest.current.gross,4847385);
 assert.equal(latest.previous.gross,4377298);
 assert.equal(latest.previousLabel,'novembro');
 assert.equal(Math.round(latest.ratio*1000)/10,10.7);
 const november=reportMonthVariation(report,11);
 assert.equal(november.current.month,11);
 assert.equal(november.previousLabel,'outubro');
 assert.equal(november.previous.gross,0);
 assert.equal(november.ratio,null);
});
test('a variação distingue queda, estabilidade e ausência de base confiável',()=>{
 const report=(previous,current)=>({year:2026,months:aggregateSalesReport([
  line({date:'2026-11-01',gross:previous}),line({date:'2026-12-01',gross:current}),
 ],2026,filters)});
 const decline=reportMonthVariation(report(4377298,3939568),12);
 assert.equal(Math.round(decline.ratio*1000)/10,-10);
 assert.equal(reportMonthVariation(report(100,0),12).ratio,-1);
 assert.equal(reportMonthVariation(report(100,100),12).ratio,0);
 assert.equal(reportMonthVariation(report(0,100),12).ratio,null);
 assert.equal(reportMonthVariation(report(null,100),12).ratio,null);
 assert.equal(reportMonthVariation(report(100,null),12).ratio,null);
 const empty={year:2026,months:aggregateSalesReport([],2026,filters)};
 assert.equal(reportMonthVariation(empty,null),null);
 assert.equal(reportMonthVariation(empty,1).ratio,null);
});
test('janeiro compara com dezembro do ano anterior usando os mesmos filtros sem somar ao ano',()=>{
 const rows=[
  line({date:'2025-11-30',gross:900}),
  line({date:'2025-12-01',gross:100}),
  line({date:'2026-01-01T01:00:00Z',gross:100}),
  line({date:'2026-01-01T03:00:00Z',gross:250}),
  line({date:'2025-12-15',gross:900,accountId:'other'}),
  line({date:'2025-12-15',gross:900,status:'cancelled'}),
 ];
 const scoped={...filters,accountId:'a'};
 const report={year:2026,...aggregateSalesReportWithPreviousDecember(rows,2026,scoped)};
 assert.deepEqual(report.months,aggregateSalesReport(rows,2026,scoped));
 assert.equal(reportTotal(report.months).gross,250);
 const january=reportMonthVariation(report,1);
 assert.equal(january.previous.gross,200);
 assert.equal(january.previousLabel,'dezembro de 2025');
 assert.equal(january.ratio,.25);
});
