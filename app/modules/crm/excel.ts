import { buildReportExcel } from '../../vendas/lib/report-export';

const baseColumns = [
  { header: 'Nome', width: 30, key: 'name' },
  { header: 'Telefone', width: 22, key: 'phone' },
  { header: 'E-mail', width: 32, key: 'email' },
  { header: 'UF', width: 10, key: 'state' },
  { header: 'Região', width: 24, key: 'region' },
  { header: 'Observações', width: 42, key: 'notes' },
];
const exportColumns = [
  { header: 'Retorno', width: 17, key: 'followUpDate' },
  { header: 'Coluna', width: 22, key: 'columnTitle' },
];

export async function gerarExcelCRM(rows: unknown[], identity = { name: 'AvantaLab', board: '' }) {
  if (rows.length) {
    const columns = [...baseColumns, ...exportColumns].map(({ key, header }) => ({
      id: key, label: header, format: key === 'followUpDate' ? 'date' : 'text',
    }));
    const data = rows.map(row => Object.fromEntries(columns.map(({ id }) => {
      const value = (row as Record<string, unknown> | null)?.[id];
      return [id, typeof value === 'string' ? value : ''];
    })));
    const workbook = await buildReportExcel({
      title: 'Clientes do CRM de Vendas', columns, rows: data,
      totals: { records: data.length }, generatedAt: new Date().toISOString(), notes: [],
    }, { name: identity.name }, identity.board ? [identity.board] : []);
    workbook.worksheets[0].name = 'Clientes';
    return workbook.xlsx.writeBuffer();
  }

  const excel = await import('exceljs/dist/exceljs.min.js') as unknown as
    typeof import('exceljs') & { default?: typeof import('exceljs') };
  const ExcelJS = excel.default ?? excel;
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Clientes', {
    views: [{ state: 'frozen', ySplit: 1, showGridLines: false }],
  });
  const columns = baseColumns;
  sheet.columns = columns;
  sheet.getColumn('phone').numFmt = '@';

  const header = sheet.getRow(1);
  header.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF003E73' } };
  header.alignment = { vertical: 'middle', horizontal: 'center' };
  header.height = 30;

  const lastRow = 101;
  for (let index = 2; index <= lastRow; index += 1) {
    const row = sheet.getRow(index);
    row.height = 21;
    row.font = { name: 'Arial', size: 11 };
    row.alignment = { vertical: 'middle', wrapText: true };
    if (index % 2 === 0) {
      columns.forEach((_, columnIndex) => {
        row.getCell(columnIndex + 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F6FA' } };
      });
    }
  }
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: lastRow, column: columns.length } };
  return workbook.xlsx.writeBuffer();
}
