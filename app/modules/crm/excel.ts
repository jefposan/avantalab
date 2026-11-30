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
  const hasClients = rows.length > 0;
  const headerRow = hasClients ? 2 : 1;
  const columns = hasClients ? [...baseColumns, ...exportColumns] : baseColumns;
  const generatedAt = new Date();

  const excel = await import('exceljs/dist/exceljs.min.js') as unknown as
    typeof import('exceljs') & { default?: typeof import('exceljs') };
  const ExcelJS = excel.default ?? excel;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'AvantaLab';
  const sheet = workbook.addWorksheet('Clientes', {
    views: [{ state: 'frozen', ySplit: headerRow, showGridLines: false }],
  });
  sheet.columns = columns.map(({ key, width }) => ({ key, width }));
  sheet.getColumn('phone').numFmt = '@';
  if (hasClients) {
    sheet.getColumn('followUpDate').numFmt = 'dd/mm/yyyy';
    sheet.mergeCells('A1:D1');
    sheet.mergeCells('E1:H1');
    const summary = sheet.getRow(1);
    summary.height = 25;
    summary.eachCell({ includeEmpty: true }, cell => {
      cell.font = { name: 'Arial', size: 11, color: { argb: 'FF003E73' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F0F5' } };
      cell.alignment = { vertical: 'middle' };
    });
    sheet.getCell('A1').value = { richText: [
      { text: 'Total de clientes: ' },
      { text: rows.length.toLocaleString('pt-BR'), font: { bold: true, name: 'Arial', size: 11 } },
    ] };
    const date = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(generatedAt);
    const time = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', timeStyle: 'short', hour12: false }).format(generatedAt);
    sheet.getCell('E1').value = `Gerado em ${date} às ${time}`;
    sheet.getCell('E1').alignment = { vertical: 'middle', horizontal: 'right' };
  }

  const header = sheet.getRow(headerRow);
  header.values = columns.map(({ header }) => header);
  header.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF003E73' } };
  header.alignment = { vertical: 'middle', horizontal: 'center' };
  header.height = 30;

  const rowCount = hasClients ? rows.length : 100;
  for (let index = 0; index < rowCount; index += 1) {
    const row = sheet.getRow(headerRow + index + 1);
    row.height = 21;
    row.font = { name: 'Arial', size: 11 };
    row.alignment = { vertical: 'middle', wrapText: true };
    const contact = rows[index] as Record<string, unknown> | null | undefined;
    columns.forEach(({ key }, columnIndex) => {
      const cell = row.getCell(columnIndex + 1);
      const value = contact?.[key];
      if (typeof value === 'string' && value) {
        const date = key === 'followUpDate' && /^\d{4}-\d{2}-\d{2}$/.test(value)
          ? new Date(value + 'T12:00:00Z') : null;
        cell.value = date && !Number.isNaN(date.getTime()) ? date : value;
      }
      if (index % 2 === 0) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F6FA' } };
    });
  }
  sheet.autoFilter = {
    from: { row: headerRow, column: 1 },
    to: { row: headerRow + rowCount, column: columns.length },
  };
  return workbook.xlsx.writeBuffer();
}
