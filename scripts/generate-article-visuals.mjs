import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const out = join(process.cwd(), 'public', 'assets', 'articles')
mkdirSync(out, { recursive: true })
const ink = '#14213d', blue = '#235de8', slate = '#526680', line = '#d5dfec'
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const R = (x,y,w,h,fill='#fff',rx=18,stroke='none') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`
const T = (x,y,s,size=26,color=ink,weight=500) => `<text x="${x}" y="${y}" fill="${color}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`
const L = (x1,y1,x2,y2,color=line,width=2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${width}"/>`
const C = (x,y,r,fill=blue) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const pill = (x,y,w,label,fill='#e5eeff',color=blue) => R(x,y,w,40,fill,20)+T(x+18,y+27,label,18,color,700)
const check = (x,y) => C(x,y,16,blue)+`<path d="M${x-7} ${y}l5 5 10-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`
const wrap = (label,body,accent=blue) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720" role="img" aria-label="${esc(label)}"><rect width="1200" height="720" fill="#f5f8fe"/>${C(1030,78,218,'#e8f0ff')}${C(137,647,150,'#ecf4ff')}${R(38,38,1124,644,'#ffffff',32,'#e5ebf5')}${R(70,71,8,36,accent,4)}${T(94,98,'ILLUSTRATIVE EXAMPLE',18,slate,700)}${body}${T(88,655,'Sample content for learning only  ·  Check your original records',17,slate,500)}</svg>`
const save = (name,label,body,accent) => writeFileSync(join(out,`${name}.svg`),wrap(label,body,accent))

save('organize-categories','Sample medical record folders grouped by category',
  T(88,168,'Give every record a clear home',45,ink,700)+
  ['Lab results','Prescriptions','Visit notes'].map((s,i)=>R(90+i*26,225+i*112,860,95,i%2?'#edf4ff':'#f8faff',20,'#d7e3f5')+R(117+i*26,237+i*112,160,27,blue,8)+T(306+i*26,284+i*112,s,31,ink,700)+T(805+i*26,283+i*112,['03 files','02 files','04 files'][i],21,slate,500)).join(''))

save('organize-file-names','Examples of clear medical document file names',
  T(88,168,'A filename you can find later',45,ink,700)+
  R(88,222,1022,335,'#f5f9ff',24)+
  [['2026-10-12','Lab result','Blood-test-report.pdf'],['2026-09-28','Appointment','Visit-summary.pdf'],['2026-08-15','Medication','Prescription-copy.pdf']].map((a,i)=>R(119,252+i*95,960,76,'#fff',14,'#dbe5f3')+pill(141,269+i*95,150,a[0])+T(312,302+i*95,a[1],23,ink,700)+T(632,301+i*95,a[2],23,slate,500)).join(''))

save('scan-framing','Sample document scan with all page corners visible',
  T(88,161,'Capture the whole page',44,ink,700)+
  R(110,202,622,374,'#dceaff',30)+R(206,220,420,340,'#fff',6,'#c9d7eb')+
  T(234,262,'LABORATORY REPORT  ·  SAMPLE',19,ink,700)+L(234,279,594,279)+
  T(234,322,'Test',20,slate,700)+T(478,322,'Result',20,slate,700)+
  [['Glucose (fasting)','92 mg/dL'],['Hemoglobin A1c','5.4%'],['Collection date','Oct 12']].map((a,i)=>T(234,367+i*56,a[0],21,ink,500)+T(478,367+i*56,a[1],20,ink,700)+L(234,380+i*56,594,380+i*56)).join('')+
  [[200,214],[632,214],[200,565],[632,565]].map(([x,y])=>C(x,y,9,blue)).join('')+
  R(777,239,300,250,'#fff',20,'#dce6f5')+T(807,289,'Before you save',27,ink,700)+check(823,334)+T(849,342,'All corners visible',20,ink)+check(823,390)+T(849,398,'Text is readable',20,ink)+check(823,446)+T(849,454,'All pages captured',20,ink))

save('scan-review','Sample scanned document review checklist with visible record details',
  T(88,161,'Review the scan, then save',44,ink,700)+
  R(96,220,550,352,'#fff',20,'#cad9ef')+pill(126,247,188,'SAMPLE REPORT')+
  T(127,321,'Glucose (fasting)',27,ink,700)+T(486,321,'92 mg/dL',26,blue,700)+L(127,341,610,341)+
  T(127,396,'Hemoglobin A1c',27,ink,700)+T(510,396,'5.4%',26,blue,700)+L(127,418,610,418)+
  T(127,474,'Collected',24,slate)+T(494,474,'Oct 12',24,ink,700)+
  R(686,229,386,325,'#eaf2ff',22)+T(720,282,'Check against the original',25,ink,700)+
  [['Names and dates',332],['Units and values',397],['Missing pages',462]].map(([s,y])=>check(734,y)+T(764,y+8,s,22,ink)).join(''))

save('appointment-pack','Illustrative appointment packet with populated document labels',
  T(88,165,'Bring the useful pieces together',43,ink,700)+
  [['Recent lab report','Oct 12 · original PDF'],['Medication list','Updated before visit'],['Previous visit notes','Questions to follow up']].map((a,i)=>R(112+i*20,225+i*107,855,89,i===1?'#edf4ff':'#fff',18,'#d4e0f1')+pill(138+i*20,244+i*107,64,String(i+1).padStart(2,'0'))+T(225+i*20,264+i*107,a[0],28,ink,700)+T(607+i*20,263+i*107,a[1],20,slate)).join(''))

save('appointment-questions','Sample written questions to bring to a doctor appointment',
  T(88,161,'Questions worth bringing along',43,ink,700)+R(102,218,989,374,'#f6f9ff',26)+
  ['Which results should we discuss?','Have any medicines changed?','What should I watch or record next?'].map((s,i)=>R(136,246+i*100,923,79,'#fff',13,'#d8e3f2')+C(177,286+i*100,20,blue)+T(171,294+i*100,String(i+1),20,'#fff',700)+T(221,297+i*100,s,27,ink,600)).join(''))

save('lab-report-fields','Illustrative blood test result with labeled test name result and unit',
  T(88,158,'Read every part of the result',44,ink,700)+R(98,208,990,366,'#fff',22,'#d5dfec')+
  pill(128,238,188,'SAMPLE REPORT')+
  [['TEST NAME','Glucose (fasting)'],['RESULT','92'],['UNIT','mg/dL'],['COLLECTION','Oct 12']].map((a,i)=>{const x=135+(i%2)*465,y=327+Math.floor(i/2)*105;return T(x,y,a[0],18,slate,700)+T(x,y+43,a[1],30,i===1?blue:ink,700)}).join('')+
  L(128,406,1059,406))

save('lab-reference-range','Illustrative lab reference range and sample result with caution',
  T(88,160,'The range belongs to the lab',43,ink,700)+
  R(102,213,990,348,'#f8faff',24)+T(143,270,'SAMPLE · FASTING GLUCOSE',19,slate,700)+
  T(143,334,'92 mg/dL',51,blue,700)+T(483,333,'Reference range on this example:',22,slate)+T(483,374,'70–99 mg/dL',30,ink,700)+
  R(143,424,887,24,'#d9e5f7',12)+R(143,424,714,24,'#a8c4fa',12)+C(623,436,19,blue)+
  T(143,511,'Ranges can vary by laboratory. Ask your clinician about your result.',21,slate))

save('tracking-date','Three illustrative original lab reports grouped by date',
  T(88,161,'Keep the original with the date',43,ink,700)+
  [['MAR 12','Lab A','Report PDF'],['JUN 18','Lab B','Report PDF'],['OCT 12','Lab A','Report PDF']].map((a,i)=>{const x=92+i*341;return R(x,228,312,329,'#fff',20,'#d6e2f1')+pill(x+23,253,110,a[0])+T(x+23,345,a[1],31,ink,700)+L(x+23,365,x+288,365)+T(x+23,417,a[2],22,slate)+T(x+23,477,'Keep the full report',21,blue,700)}).join(''))

save('tracking-timeline','Illustrative dated lab report timeline for appointment preparation',
  T(88,159,'Make the history easy to follow',43,ink,700)+L(164,338,1024,338,blue,5)+
  [['Mar 12','Original report'],['Jun 18','Lab + units'],['Oct 12','Bring to visit']].map((a,i)=>{const x=153+i*420;return C(x+12,338,17,blue)+R(x-44,i===1?398:216,251,90,'#fff',18,'#d5e0f0')+T(x-22,(i===1?398:216)+35,a[0],25,ink,700)+T(x-22,(i===1?398:216)+67,a[1],19,slate)}).join(''))

save('medication-list','Sample populated medication list showing relevant fields',
  T(88,158,'A list you can actually use',44,ink,700)+R(93,213,1002,366,'#fff',22,'#d5dfec')+
  T(128,266,'MEDICINE',18,slate,700)+T(500,266,'DIRECTIONS',18,slate,700)+T(862,266,'SOURCE',18,slate,700)+L(125,285,1060,285)+
  [['Vitamin D · example','1 tablet in morning','Bottle label'],['Allergy medicine · example','As directed','Prescription']].map((a,i)=>{const y=335+i*105;return T(128,y,a[0],24,ink,700)+T(500,y,a[1],23,ink)+T(862,y,a[2],21,slate)+L(125,y+34,1060,y+34)}).join('')+
  T(128,543,'Copy your own prescribed details exactly; never guess a dose.',19,slate))

save('medication-update','Filled medication list update checklist for appointments',
  T(88,158,'Keep the list current',44,ink,700)+R(100,217,1000,360,'#f6f9ff',25)+
  [['New medicine?','Add it from the label.'],['Dose changed?','Update the old entry.'],['Stopped taking it?','Record the date and why.']].map((a,i)=>{const y=273+i*94;return check(145,y)+T(181,y+9,a[0],27,ink,700)+T(560,y+8,a[1],24,slate)}).join(''))

save('records-portal','Illustrative patient portal menu showing useful record types',
  T(88,158,'Start with your patient portal',44,ink,700)+R(104,209,983,372,'#fff',24,'#d4e0f1')+
  pill(135,235,195,'EXAMPLE PORTAL')+
  [['Visit summaries','Open or download'],['Lab results','Save the full PDF'],['Medication history','Check the dates']].map((a,i)=>{const y=323+i*79;return R(136,y-39,919,64,i===1?'#edf4ff':'#fff',12)+T(163,y,a[0],25,ink,700)+T(751,y,a[1],20,blue,700)}).join(''))

save('records-request','Sample process for requesting and checking copies of medical records',
  T(88,156,'Request, check, then store',44,ink,700)+
  [['01','Find the provider','Where was care given?'],['02','Request a copy','Portal or records office'],['03','Check the pages','Dates and missing items'],['04','Store securely','Keep the original copy']].map((a,i)=>{const x=87+i*270;return R(x,229,247,319,'#fff',21,'#d6e2f1')+C(x+46,277,26,blue)+T(x+32,285,a[0],19,'#fff',700)+T(x+23,357,a[1],24,ink,700)+T(x+23,408,a[2],18,slate)}).join(''))

console.log(`Created 14 SVG article visuals in ${out}`)

