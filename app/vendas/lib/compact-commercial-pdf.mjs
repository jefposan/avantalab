const w = 595.28, h = 841.89, margin = 28, right = w - margin, content = w - 2 * margin;
const amount = new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const quantity = new Intl.NumberFormat('pt-BR');
export const commercialPdfMoney = value => 'R$ ' + amount.format(Number(value) || 0);
const clean = value => String(value ?? '').normalize('NFC').replace(/[^\x20-\x7e\xa0-\xff]/g,' ');

export async function createCommercialPdf({title, metadata, footer, company = {}, logo: logoSource}) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const ink = rgb(.08,.13,.18), muted = rgb(.33,.39,.44), rule = rgb(.8,.83,.85), tint = rgb(.94,.96,.96);
  const accent = rgb(0,.43,.40), totalTint = rgb(.91,.96,.95), stripe = rgb(.975,.98,.985);

  const pdf = await PDFDocument.create();
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = logoSource && (logoSource.format === 'jpg' ? await pdf.embedJpg(logoSource.bytes) : await pdf.embedPng(logoSource.bytes));
  let page, y;

  const newPage = () => { page=pdf.addPage([w,h]); y=h-margin; };
  const text = (value,x,top,size=8.5,options={}) => {
    const font=options.bold ? bold : normal;
    const label=clean(value);
    const drawX=options.right ? x-font.widthOfTextAtSize(label,size) : x;
    page.drawText(label,{x:drawX,y:top-size,size,font,color:options.color || ink});
  };
  const wrap = (value,width,size=8.5,font=normal) => {
    const lines=[];
    let current='';
    for(const word of clean(value).split(/\s+/).filter(Boolean)){
      const candidate=current ? current+' '+word : word;
      if(font.widthOfTextAtSize(candidate,size)<=width){ current=candidate; continue; }
      if(current)lines.push(current);
      let rest=word;
      while(font.widthOfTextAtSize(rest,size)>width){
        let cut=1;
        while(font.widthOfTextAtSize(rest.slice(0,cut+1),size)<=width)cut++;
        lines.push(rest.slice(0,cut)); rest=rest.slice(cut);
      }
      current=rest;
    }
    return current ? [...lines,current] : lines;
  };
  const horizontal = top => page.drawLine({start:{x:margin,y:top},end:{x:right,y:top},thickness:.6,color:rule});
  const ensure = (height, continuation) => {
    if(y-height>=margin+9)return;
    newPage();
    continuation?.();
  };
  const infoRow = cells => {
    const cellWidth = content / cells.length;
    const fields = cells.map(([label,value]) => ({ label, lines:wrap(value,cellWidth-9) }));
    const count = Math.max(1,...fields.map(field=>field.lines.length));
    const height = count * 11 + 20;
    if (height <= h - 2*margin - 9) ensure(height);
    const drawFields = (offset,take) => fields.forEach(({label,lines},index) => {
      const x = margin + index * cellWidth;
      if (!offset || offset < lines.length) text(label,x,y,7.5,{color:muted,bold:true});
      lines.slice(offset,offset+take).forEach((line,i)=>text(line,x,y-12-i*11));
    });
    for (let offset=0;offset<count;) {
      ensure(31);
      const capacity = Math.floor((y-margin-29)/11);
      const take = Math.min(count-offset,capacity);
      drawFields(offset,take);
      y-=take*11+20;
      offset+=take;
    }
  };
  const section = title => {
    ensure(24);
    page.drawRectangle({x:margin,y:y-16,width:content,height:16,color:tint});
    text(title,margin+5,y-4,7.5,{bold:true});
    y-=21;
  };
  const paragraph = (value,{space=4}={}) => {
    for(const line of wrap(value,content-10)){
      ensure(11);
      text(line,margin+5,y,8.5);
      y-=11;
    }
    y-=space;
  };
  const table = (rows,columns,closingHeight=0) => {
    const ends=[margin];
    columns.forEach(col=>ends.push(ends.at(-1)+content*col.width));
    const drawHeader=()=>{
      page.drawRectangle({x:margin,y:y-16,width:content,height:16,color:tint});
      columns.forEach(({title,right},i)=>text(title,right?ends[i+1]-5:ends[i]+5,y-4,7,{bold:true,right}));
      y-=16;
    };
    const preparedRows = rows.map(values=>{
      const fields=values.map((value,i)=>wrap(value,ends[i+1]-ends[i]-10,8.5));
      const count=Math.max(1,...fields.map(lines=>lines.length));
      return {fields,count,height:Math.max(16,count*10.5+4)};
    });
    const pageCapacity = h - 2*margin - 25;
    const rowSpace = (height,index) => {
      const withClosing = height + (index === rows.length - 1 ? closingHeight : 0);
      return withClosing <= pageCapacity ? withClosing : Math.min(height,pageCapacity);
    };
    const firstHeight = preparedRows[0]?.height ?? 16;
    ensure(16 + (firstHeight <= pageCapacity ? rowSpace(firstHeight,0) : 16));
    drawHeader();
    preparedRows.forEach(({fields,count,height:rowHeight},index)=>{
      if (rowHeight <= pageCapacity) ensure(rowSpace(rowHeight,index),drawHeader);
      for (let offset=0;offset<count;) {
        ensure(16,drawHeader);
        const capacity=Math.max(1,Math.floor((y-margin-13)/10.5));
        const take=Math.min(count-offset,capacity);
        const fragmentHeight=Math.max(16,take*10.5+4);
        if(index%2)page.drawRectangle({x:margin,y:y-fragmentHeight,width:content,height:fragmentHeight,color:stripe});
        fields.forEach((lines,i)=>{
          const alignRight=columns[i].right;
          lines.slice(offset,offset+take).forEach((value,k)=>text(value,alignRight?ends[i+1]-5:ends[i]+5,y-(fragmentHeight-take*10.5)/2-k*10.5,8.5,{right:alignRight}));
        });
        y-=fragmentHeight;
        offset+=take;
      }
    });
  };
  const total = (label,value,details=[],notes='')=>{
    const boxWidth=content*.45;
    const sx=right-boxWidth;
    const notesWidth=content-boxWidth-12;
    const notesLines=wrap(notes,notesWidth);
    const totalValue = commercialPdfMoney(value);
    const inline = bold.widthOfTextAtSize(label,8) + bold.widthOfTextAtSize(totalValue,13) + 22 <= boxWidth;
    const boxHeight = inline ? 24 : 36;
    const summaryHeight=boxHeight+(details.length?5+details.length*12:0);
    const notesHeight=notesLines.length?12+notesLines.length*11:0;
    ensure(summaryHeight+12);
    const onThisPage=Math.max(0,Math.floor((y-margin-39)/11));
    const height=Math.max(summaryHeight,Math.min(notesHeight,12+onThisPage*11));
    horizontal(y); y-=6;
    if(notesLines.length){
      text('OBSERVAÇÕES',margin,y,7.5,{bold:true,color:muted});
      notesLines.slice(0,onThisPage).forEach((line,i)=>text(line,margin,y-12-i*11));
    }
    page.drawRectangle({x:sx,y:y-boxHeight,width:boxWidth,height:boxHeight,color:totalTint});
    text(label,sx+7,y-8,8,{bold:true});
    text(totalValue,right-7,y-(inline?5.5:18),13,{right:true,bold:true,color:accent});
    details.forEach(([name,value],i)=>{
      const top=y-boxHeight-5-i*12;
      text(name,sx+7,top,8);
      text(value,right-7,top,8,{right:true});
    });
    y-=height+12;
    for (const line of notesLines.slice(onThisPage)) paragraph(line,{space:0});
  };
  const save = () => {
    const pages=pdf.getPages();
    pages.forEach((current,i)=>{
      current.drawLine({start:{x:margin,y:margin},end:{x:right,y:margin},thickness:.5,color:rule});
      current.drawText(footer,{x:margin,y:margin-13,size:7.5,font:normal,color:muted});
      const displayedPage=`${i+1}/${pages.length}`;
      current.drawText(displayedPage,{x:right-normal.widthOfTextAtSize(displayedPage,7.5),y:margin-13,size:7.5,font:normal,color:muted});
    });
    return pdf.save();
  };
  newPage();
  const start = y;
  const identityWidth = content * .59;
  const companyName = company.name?.trim() || company.legalName?.trim() || 'Empresa emitente';
  if (logo) {
    const size=logo.scaleToFit(122,32);
    const bottom=y-size.height;
    if (logoSource.darkBackground) page.drawRectangle({x:margin-3,y:bottom-3,width:size.width+6,height:size.height+6,color:ink});
    page.drawImage(logo,{x:margin,y:bottom,width:size.width,height:size.height});
    y=bottom-5;
    const identity=[company.legalName,[company.document,company.city].filter(Boolean).join(' · ')].filter(Boolean);
    for (const entry of identity) {
      for (const line of wrap(entry,identityWidth,8)) {
        text(line,margin,y,8);
        y-=11;
      }
    }
  } else {
    for (const line of wrap(companyName,identityWidth,15,bold)) {
      text(line,margin,y,15,{bold:true,color:accent});
      y-=18;
    }
  }
  y=Math.min(y,start-58);
  const identityX=margin+content*.62;
  text(title,identityX,start,15,{bold:true});
  metadata.forEach((line,i)=>text(line,identityX,start-21-i*12,8,{color:muted}));
  y-=4; horizontal(y); y-=10;
  return { infoRow, section, paragraph, table, total, save };
}

export const commercialPdfColumns=[
  { title:'CÓDIGO',width:.112 },{ title:'DESCRIÇÃO',width:.507 },
  { title:'QTD.',width:.107,right:true },{ title:'UNIT. (R$)',width:.127,right:true },{ title:'TOTAL (R$)',width:.147,right:true },
];
export const commercialPdfRows = items => items.map(({sku,name,quantity:count,unit,unitPrice})=>[
  sku,
  name,
  [quantity.format(count),unit].filter(Boolean).join(' '),
  amount.format(unitPrice),
  amount.format(count*unitPrice),
]);
export function commercialPdfFileName(number, fallback) {
  return `${String(number || fallback).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-')}.pdf`;
}
