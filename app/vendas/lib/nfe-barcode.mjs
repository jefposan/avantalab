import {isNfeAccessKey} from './fiscal-identifiers.mjs';
// CODE-128 C para pares numéricos; A para letras maiúsculas. Chaves numéricas
// mantêm exatamente a sequência anterior. 101: C→A; 99: A→C (tabela CODE-128).
export function encodeNfeBarcode(key) {
 if(!isNfeAccessKey(key))return [];
 const words=[105];let mode='C',i=0;
 while(i<key.length){
  const run=/^[0-9]+/.exec(key.slice(i))?.[0].length||0;
  if(mode==='C'){
   if(run>=2){words.push(Number(key.slice(i,i+2)));i+=2;continue;}
   words.push(101);mode='A';
  }else if(run>=4){
   if(run%2===1){words.push(key.charCodeAt(i)-32);i++;}
   words.push(99);mode='C';continue;
  }
  words.push(key.charCodeAt(i)-32);i++;
 }
 const checksum=words.reduce((sum,word,index)=>sum+word*(index||1),0)%103;
 return [...words,checksum,106];
}

const CODE_128_PATTERNS = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112',
];

export function nfeBarcodePatterns(key) {
 return encodeNfeBarcode(key).map(value => CODE_128_PATTERNS[value]);
}
