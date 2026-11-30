import { ESTADOS_BRASIL } from '../../lib/cadastro-perfil';

const baseColumns = [
  { header: 'Nome', width: 30, key: 'name' },
  { header: 'Telefone', width: 22, key: 'phone' },
  { header: 'E-mail', width: 32, key: 'email' },
  { header: 'UF', width: 10, key: 'state' },
  { header: 'Região', width: 36, key: 'region' },
  { header: 'Observações', width: 42, key: 'notes' },
];
const exportColumns = [
  { header: 'Data de retorno', width: 20, key: 'followUpDate' },
  { header: 'Etapa', width: 29, key: 'columnTitle' },
];

export async function gerarExcelCRM(rows: unknown[], stages: string[] = []) {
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
  sheet.getColumn('phone').numFmt = '[<10000000000](00) 0000-0000;(00) 00000-0000';
  const options = workbook.addWorksheet('Opções', { state: 'veryHidden' });
  ESTADOS_BRASIL.forEach((uf, index) => { options.getCell(index + 1, 1).value = uf; });
  workbook.definedNames.add("'Opções'!$A$1:$A$27", 'CRM_UFs');
  if (hasClients && stages.length) {
    stages.forEach((stage, index) => { options.getCell(index + 1, 2).value = stage; });
    workbook.definedNames.add(`'Opções'!$B$1:$B$${stages.length}`, 'CRM_Etapas');
  }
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

  const rowCount = Math.max(1000, rows.length);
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
        const digits = value.replace(/\D/g, '');
        if (date && !Number.isNaN(date.getTime())) cell.value = date;
        else if (key === 'phone' && /^[1-9]\d{9,10}$/.test(digits)) cell.value = Number(digits);
        else if (key === 'name' || key === 'region') cell.value = value.toLocaleLowerCase('pt-BR').replace(/(^|[^\p{L}])(\p{L})/gu, (_, prefix, initial) => prefix + initial.toLocaleUpperCase('pt-BR'));
        else if (key === 'notes') cell.value = value.replace(/(^|[.!?]\s+|\n)([^\S\n]*)(\p{L})/gu, (_, prefix, spaces, initial) => prefix + spaces + initial.toLocaleUpperCase('pt-BR'));
        else if (key === 'state') cell.value = value.toUpperCase();
        else cell.value = value;
      }
      if (key === 'name' || key === 'region' || key === 'notes') cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      if (['phone', 'email', 'state', 'followUpDate', 'columnTitle'].includes(key)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      }
      if (key === 'state' || (key === 'columnTitle' && stages.length)) {
        cell.dataValidation = { type: 'list', allowBlank: true, formulae: [key === 'state' ? 'CRM_UFs' : 'CRM_Etapas'],
          showErrorMessage: true, errorStyle: 'stop', errorTitle: 'Opção inválida', error: 'Escolha um item da lista.' };
      }
      if (key === 'email') {
        const address = cell.address;
        cell.dataValidation = { type: 'custom', allowBlank: true, showErrorMessage: true, errorStyle: 'stop',
          formulae: [`IFERROR(AND(LEN(${address})<=254,ISERROR(SEARCH(" ",${address})),LEN(${address})-LEN(SUBSTITUTE(${address},"@",""))=1,FIND("@",${address})>1,FIND("@",${address})<LEN(${address})),FALSE)`],
          errorTitle: 'E-mail inválido', error: 'Informe um endereço no formato nome@dominio.' };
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
