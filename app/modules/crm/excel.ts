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

export async function gerarExcelCRM(rows: unknown[]) {
  const excel = await import('exceljs/dist/exceljs.min.js') as unknown as
    typeof import('exceljs') & { default?: typeof import('exceljs') };
  const ExcelJS = excel.default ?? excel;
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Clientes', {
    views: [{ state: 'frozen', ySplit: 1, showGridLines: false }],
  });
  const columns = rows.length ? [...baseColumns, ...exportColumns] : baseColumns;
  sheet.columns = columns;
  sheet.getColumn('phone').numFmt = '@';
  if (rows.length) sheet.getColumn('followUpDate').numFmt = 'dd/mm/yyyy';

  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };
  header.alignment = { vertical: 'middle', horizontal: 'center' };
  header.height = 24;

  const lastRow = rows.length ? rows.length + 1 : 101;
  for (let index = 2; index <= lastRow; index += 1) {
    const row = sheet.getRow(index);
    const contact = rows[index - 2] as Record<string, unknown> | undefined;
    row.height = 20;
    row.alignment = { vertical: 'middle', wrapText: true };
    columns.forEach(({ key }, columnIndex) => {
      const cell = row.getCell(columnIndex + 1);
      const value = contact?.[key];
      if (typeof value === 'string' && value) {
        const date = key === 'followUpDate' ? new Date(value + 'T00:00:00Z') : null;
        cell.value = date && !Number.isNaN(date.getTime()) ? date : value;
      }
      cell.border = { bottom: { style: 'thin', color: { argb: 'FFDCE5E3' } } };
    });
  }
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: lastRow, column: columns.length } };
  return workbook.xlsx.writeBuffer();
}
