const XLSX = require('xlsx');
const fs = require('fs');

const [,, inPath, outPath] = process.argv;
if (!inPath || !outPath) {
  console.error('Usage: node parse_schedule.js <input.xls> <output.json>');
  process.exit(1);
}

function getCellString(sheet, r, c) {
  const cell = sheet[XLSX.utils.encode_cell({ r, c })];
  if (!cell) return '';
  const v = cell.w !== undefined ? cell.w : cell.v;
  if (v === undefined || v === null) return '';
  return String(v);
}
const norm = (sheet, r, c) => getCellString(sheet, r, c).replace(/\s+/g, ' ').trim();

const MONTH_MAP = {
  'сентябрь': 9, 'октябрь': 10, 'ноябрь': 11, 'декабрь': 12,
  'август': 8, 'январь': 1, 'февраль': 2, 'март': 3,
  'апрель': 4, 'май': 5, 'июнь': 6, 'июль': 7
};
const WD_MAP = {
  'понедельник': 1, 'вторник': 2, 'среда': 3, 'четверг': 4,
  'пятница': 5, 'суббота': 6, 'воскресенье': 0
};
const normWd = (s) => s.replace(/\s+/g, '').toLowerCase();

function parseContent(raw) {
  const contentRawNorm = raw.replace(/\s+/g, ' ').trim();
  let text = raw.replace(/\r/g, '').trim();

  let classroom = null;
  const ROOM_LETTER = '(?:(?!(?:ФКМ|МАШ|БАГ|ГОР))[A-Za-zА-ЯЁа-яё](?![A-Za-zА-ЯЁа-яё]))?';
  const BUILDING = '(?:ФКМ|МАШ|БАГ|ГОР)';
  // \b не работает с кириллицей (считает её не-словом), поэтому свои границы
  const LB = '(?<![A-Za-zА-ЯЁа-яё0-9])';
  const LB_DOT = '(?<![A-Za-zА-ЯЁа-яё0-9.])'; // для "п." — не цеплять инициалы вида Э.П. + номер
  const RB = '(?![A-Za-zА-ЯЁа-яё0-9])';
  const clsRe = new RegExp(
    '(ауд\\s*\\.?\\s*(?:п\\.\\s*)?\\d+\\s*' + ROOM_LETTER + '\\s*[\\d\\-\\.\\s]*(?:\\s*' + BUILDING + ')?' +
    '|Л\\/з\\s*№\\s*\\d+\\s*' + ROOM_LETTER + '\\s*[\\d\\-\\.\\s]*(?:\\s*' + BUILDING + ')?' +
    '|' + LB_DOT + 'п\\.\\s*\\d+\\s*' + ROOM_LETTER + '\\s*[\\d\\-\\.]*\\s*' + BUILDING + RB +
    '|' + LB + '\\d+(?:-\\d+)?\\s*' + ROOM_LETTER + '\\s*' + BUILDING + RB +
    '|(?:Тир|с\\/зал|с\\/з|А\\/з|спорт\\/г|спортзал|спорт\\.?\\s*гор\\.?|спорт\\.?\\s*городок|спортгородок|Стрельбище|Полигон|бассейн)\\s*(?:№\\s*\\d+\\s*' + ROOM_LETTER + '\\s*)?(?:\\s*' + BUILDING + ')?' + RB +
    '|СИЗО\\s*\\d*)', 'gi');
  const clsAll = text.match(clsRe);
  if (clsAll) {
    classroom = [...new Set(clsAll.map(s => s.replace(/\s+/g, ' ').trim()))].join(', ');
    for (const m of clsAll) text = text.replace(m, ' ');
  }

  let teacher = null;
  const teachRe = /([А-ЯЁ][а-яё]+(?:-[А-ЯЁ][а-яё]+)?\s*[А-ЯЁ]\.\s*[А-ЯЁ]\.?)/g;
  const teachAll = text.match(teachRe);
  if (teachAll) {
    teacher = [...new Set(teachAll.map(s => s.trim()))].join(', ');
    for (const m of teachAll) text = text.replace(m, ' ');
  }
  // placeholder "Преподаватель 2.8." вместо ФИО
  text = text.replace(/преподаватель[\s\d.]*/gi, ' ');

  // время внутри ячейки (напр. "17.05-20.25 ...") имеет приоритет над временем пары;
  // не трогаем темы вида "т. 1.2-3.4"
  let timeOverride = null;
  const rangeRe = /(?<!т\.\s)(\d{1,2}\.\d{2}\s*-\s*\d{1,2}\.\d{2})/i;
  const rangeM = text.match(rangeRe);
  if (rangeM) {
    timeOverride = rangeM[1].replace(/\s+/g, '');
    text = text.replace(rangeM[0], ' ');
  } else {
    text = text.replace(/^\s*\d{1,2}\.\d{2}\s+/, ' ');
  }

  let topic = null;
  // нормализуем опечатку "т.т.3-13" -> "т. 3-13", иначе первое "т." останется мусором в предмете;
  // первый "т." обязан быть отдельным токеном (начало/пробел/скобка), иначе "прест. т.1" -> "прес"
  text = text.replace(/(^|[\s(])т\.\s*т\.\s*(\d)/gi, '$1т. $2');
  const topicRe = /т\.\s*\d+(?:\s*[\.\,\-\/]\s*\d+)*/i;
  const topicM = text.match(topicRe);
  if (topicM) {
    topic = topicM[0].replace(/\s+/g, ' ').replace(/\s*([\.,\-\/])\s*/g, '$1').trim();
    topic = topic.replace(/^т\.\s*/i, 'т. ');
    text = text.replace(topicM[0], ' ');
  }

  let lessonType = 'unknown';
  let typeLabel = null;
  // "к.р." без границ бьёт по инициалам ("Сидоров К.Р.") и словам ("знак. решения"),
  // поэтому ищем по тексту БЕЗ преподавателей (они вырезаны выше) и с границами токена.
  // Покрывает: к.р. / к. р. / к.раб. / контр.раб. / контр. раб. / контр. работа / контрольная работа
  const CONTROL_RE = /(?:^|[\s(])контр(?:ольн[а-яё]*)?\.?\s*раб(?:от[а-яё]*)?\.?(?=[\s).,;:!?]|$)|(?:^|[\s(])к\.\s*р(?:аб)?\.?(?=[\s).,;:!?]|$)/i;
  const CONTROL_CLEAN_RE = /(^|[\s(])(?:контр(?:ольн[а-яё]*)?\.?\s*раб(?:от[а-яё]*)?\.?|к\.\s*р(?:аб)?\.?)(?=[\s).,;:!?]|$)/gi;
  if (/диф\.?\s*зач/i.test(raw)) { lessonType = 'dif_zachet'; typeLabel = 'Диф. зачёт'; }
  else if (/зач/i.test(raw)) { lessonType = 'zachet'; typeLabel = 'Зачёт'; }
  else if (/коллоквиум/i.test(raw)) { lessonType = 'colloquium'; typeLabel = 'Коллоквиум'; }
  else if (CONTROL_RE.test(text)) { lessonType = 'control'; typeLabel = 'Контр. работа'; }
  else if (/информационный час|инф\.\s*час|курат/i.test(raw)) { lessonType = 'info'; typeLabel = 'Инф. час'; }
  else if (/лекция/i.test(raw)) { lessonType = 'lecture'; typeLabel = 'Лекция'; }
  else if (/(?:^|\s)л(?:\s|$|[.,])/i.test(' ' + text + ' ')) { lessonType = 'lecture'; typeLabel = 'Лекция'; }
  else if (/лабораторная работа/i.test(raw)) { lessonType = 'practice'; typeLabel = 'Практика'; }
  else if (/(?:^|\s)(?:лб\.?|лаб\.?)(?:\s|$|[.,])/i.test(' ' + text + ' ')) { lessonType = 'practice'; typeLabel = 'Практика'; }
  else if (/(?:^|\s)пр\*?(?:\s|$|[.,])/i.test(' ' + text + ' ')) { lessonType = 'practice'; typeLabel = 'Практика'; }
  else if (/(?:^|\s)[сc]\*?(?:\s|$|[.,])/i.test(' ' + text + ' ')) { lessonType = 'seminar'; typeLabel = 'Семинар'; }

  if (lessonType === 'info') {
    return { subject: 'Информационный час', topic: null, lessonType, type: typeLabel, teacher: null, classroom, content_raw: contentRawNorm };
  }

  text = text.replace(/диф\.?\s*зач[её]т?/gi, ' ');
  text = text.replace(/зач[её]т/gi, ' ');
  text = text.replace(/коллоквиум/gi, ' ');
  text = text.replace(CONTROL_CLEAN_RE, '$1 ');
  text = text.replace(/лекция/gi, ' ');
  text = text.replace(/(^|\s)л(\s|$|[.,])/gi, '$1 $2');
  text = text.replace(/лабораторная работа/gi, ' ');
  text = text.replace(/(^|\s)(?:лб\.?|лаб\.?)(\s|$|[.,])/gi, '$1 $2');
  text = text.replace(/(^|\s)пр\*?(\s|$|[.,])/gi, '$1 $2');
  text = text.replace(/(^|\s)[сc]\*?(\s|$|[.,])/gi, '$1 $2');
  text = text.replace(/\(\s*\)/g, ' '); // пустые скобки после вырезания маркеров: "(к.р.)" -> " "
  const subject = text.replace(/\s+/g, ' ').trim()
    .replace(/^[,\-\s]+|[,\-\s]+$/g, '')
    .replace(/\s+/g, ' ').trim()
    // страховка от опечаток вида "т.т.3-13": одинокое "т." в хвосте предмета
    .replace(/\sт\.?$/i, '');

  if (lessonType === 'unknown' && /^информационный$/i.test(subject)) {
    return { subject: 'Информационный час', topic: null, lessonType: 'info', type: 'Инф. час', teacher: null, classroom, content_raw: contentRawNorm };
  }

  return { subject: subject || null, topic, lessonType, type: typeLabel, teacher, classroom, timeOverride, content_raw: contentRawNorm };
}

function resolveDate(day, headerM, expectedDow, baseYear) {
  const roll = (m, y) => {
    while (m < 1) { m += 12; y--; }
    while (m > 12) { m -= 12; y++; }
    return [m, y];
  };
  const y0 = headerM <= 2 ? baseYear + 1 : baseYear;
  const cands = [[headerM, y0]];
  { const [m, y] = roll(headerM - 1, y0); cands.push([m, y]); }
  { const [m, y] = roll(headerM + 1, y0); cands.push([m, y]); }
  for (const [m, y] of cands) {
    const d = new Date(y, m - 1, day);
    if (d.getFullYear() !== y || d.getMonth() !== m - 1 || d.getDate() !== day) continue;
    if (d.getDay() === expectedDow) return [m, y];
  }
  for (const [m, y] of [[9, baseYear], [10, baseYear], [11, baseYear], [12, baseYear], [1, baseYear + 1], [2, baseYear + 1], [8, baseYear]]) {
    const d = new Date(y, m - 1, day);
    if (d.getFullYear() !== y || d.getMonth() !== m - 1 || d.getDate() !== day) continue;
    if (d.getDay() === expectedDow) return [m, y];
  }
  return null;
}

function main() {
  console.log('Reading', inPath);
  const wb = XLSX.readFile(inPath, { cellDates: true });
  const sheetName = wb.SheetNames.includes('Расписание') ? 'Расписание' : wb.SheetNames[0];
  const sh = wb.Sheets[sheetName];
  const range = XLSX.utils.decode_range(sh['!ref']);
  console.log('Sheet:', sheetName, 'ref:', sh['!ref'], 'merges:', (sh['!merges'] || []).length);

  let baseYear = new Date().getFullYear();
  outer: for (let r = 0; r <= Math.min(12, range.e.r); r++) {
    for (let c = 0; c <= range.e.c; c++) {
      const m = norm(sh, r, c).match(/(\d{4})\/\d{4}/);
      if (m) { baseYear = parseInt(m[1], 10); break outer; }
    }
  }
  console.log('Base year:', baseYear);

  const merges = sh['!merges'] || [];

  const dateRows = [];
  for (let r = range.s.r; r <= range.e.r; r++) {
    if (norm(sh, r, 0).toLowerCase().includes('числа месяца')) dateRows.push(r);
  }
  if (!dateRows.length) throw new Error('Не найдены строки "Числа месяца"');
  console.log('Date rows:', dateRows);

  const isGroup = (r) => /^\d{4,}$/.test(norm(sh, r, 2).replace(/\s+/g, ''));
  const isPairNum = (r) => /^[1-8]$/.test(norm(sh, r, 1).trim());
  // пары идут подряд строками групп; иногда разделителя нет — новая пара
  // начинается строкой с номером (у блока уже есть свой номер)
  const splitBlocks = (dataStart, dataEnd) => {
    const blocks = [];
    let r = dataStart;
    while (r <= dataEnd) {
      if (!isGroup(r)) { r++; continue; }
      const blockRows = [];
      let hasPair = false;
      while (r <= dataEnd && isGroup(r)) {
        if (isPairNum(r) && hasPair) break;
        if (isPairNum(r)) hasPair = true;
        blockRows.push(r); r++;
      }
      if (blockRows.length) blocks.push(blockRows);
    }
    return blocks;
  };
  const blockTime = (blockRows) => {
    let pairNumber = null;
    for (const rr of blockRows) {
      if (isPairNum(rr)) { pairNumber = parseInt(norm(sh, rr, 1).trim(), 10); break; }
    }
    const frags = blockRows
      .map(rr => norm(sh, rr, 1).replace(/\s+/g, ''))
      .filter(s => /[.\-]/.test(s) && !/^[1-8]$/.test(s));
    // "8.30"+"-9.50" -> склейка; "8.40"+"10.00" (конец без дефиса) -> через дефис
    let time = frags.join('');
    if (!time.includes('-') && frags.length >= 2) time = frags[0] + '-' + frags[frags.length - 1];
    return { pairNumber, time };
  };
  const WELL_TIME = /^\d{1,2}\.\d{2}-\d{1,2}\.\d{2}$/;
  // pre-pass: эталонное время каждой пары (на случай обрезанных блоков)
  const timeVotes = {};
  for (let bi = 0; bi < dateRows.length; bi++) {
    const ds = dateRows[bi] + 1, de = (bi + 1 < dateRows.length) ? (dateRows[bi + 1] - 2) : range.e.r;
    for (const b of splitBlocks(ds, de)) {
      const { pairNumber, time } = blockTime(b);
      if (pairNumber && WELL_TIME.test(time)) {
        timeVotes[pairNumber] = timeVotes[pairNumber] || {};
        timeVotes[pairNumber][time] = (timeVotes[pairNumber][time] || 0) + 1;
      }
    }
  }
  const timeByPair = {};
  for (const [p, votes] of Object.entries(timeVotes)) {
    timeByPair[p] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
  }
  console.log('Time by pair:', JSON.stringify(timeByPair));
  const lessons = [];
  let unresolvedCols = 0;

  for (let bi = 0; bi < dateRows.length; bi++) {
    const dateRow = dateRows[bi];
    const monthRow = dateRow - 1;
    const dataStart = dateRow + 1;
    const dataEnd = (bi + 1 < dateRows.length) ? (dateRows[bi + 1] - 2) : range.e.r;

    let weekdayKey = null;
    for (let r = dataStart; r <= dataEnd; r++) {
      const k = normWd(norm(sh, r, 0));
      if (WD_MAP[k] !== undefined) { weekdayKey = k; break; }
    }
    if (!weekdayKey) { console.warn(`Block ${bi} (dateRow ${dateRow}): weekday not found, skip`); continue; }
    const expectedDow = WD_MAP[weekdayKey];

    let curMonthName = null;
    const headerMonthPerCol = {};
    for (let c = 4; c <= range.e.c; c++) {
      const mv = norm(sh, monthRow, c).toLowerCase();
      if (MONTH_MAP[mv]) curMonthName = mv;
      headerMonthPerCol[c] = curMonthName;
    }

    const datePerCol = {};
    for (let c = 4; c <= range.e.c; c++) {
      const dayStr = norm(sh, dateRow, c);
      if (!/^\d{1,2}$/.test(dayStr)) continue;
      const headerName = headerMonthPerCol[c];
      if (!headerName || !MONTH_MAP[headerName]) continue;
      const res = resolveDate(parseInt(dayStr, 10), MONTH_MAP[headerName], expectedDow, baseYear);
      if (!res) { unresolvedCols++; continue; }
      const [m] = res;
      datePerCol[c] = `${String(dayStr).padStart(2, '0')}.${String(m).padStart(2, '0')}.${res[1]}`;
    }

    // pair blocks: consecutive rows with groups (split on repeated pair number)
    for (const blockRows of splitBlocks(dataStart, dataEnd)) {
      const groups = blockRows.map(rr => norm(sh, rr, 2).replace(/\s+/g, ''));

      let { pairNumber, time } = blockTime(blockRows);
      if (!WELL_TIME.test(time || '') && pairNumber && timeByPair[pairNumber]) time = timeByPair[pairNumber];

      for (let c = 4; c <= range.e.c; c++) {
        const date = datePerCol[c];
        if (!date) continue;
        // merges covering (blockRows x c)
        const covering = merges.filter(m =>
          m.s.c <= c && c <= m.e.c &&
          m.s.r <= blockRows[blockRows.length - 1] && m.e.r >= blockRows[0] &&
          (m.e.r > m.s.r || m.e.c > m.s.c));
        // keep only merges that actually span >1 cell in rows or cols within our block
        const rowCovered = new Set();
        for (const m of covering) {
          const rowsInBlock = blockRows.filter(rr => rr >= m.s.r && rr <= m.e.r);
          if (!rowsInBlock.length) continue;
          // horizontal-only merge (single row): treat as normal single cell, skip merge logic
          if (m.s.r === m.e.r) continue;
          const rawTop = getCellString(sh, m.s.r, m.s.c).trim();
          const nTop = rawTop.replace(/\s+/g, ' ').trim();
          rowsInBlock.forEach(rr => rowCovered.add(rr));
          if (!nTop || nTop === '0') continue;
          const parsed = parseContent(rawTop);
          if (!parsed.subject) continue;
          const coveredGroups = [...new Set(rowsInBlock.map(rr => groups[blockRows.indexOf(rr)]))];
          const joint = coveredGroups.length > 1;
          for (const g of coveredGroups) {
            lessons.push({
              group: String(g), date, time: parsed.timeOverride || time,
              ...(pairNumber ? { pairNumber } : {}),
              subject: parsed.subject,
              ...(parsed.topic ? { topic: parsed.topic } : {}),
              lessonType: parsed.lessonType || 'unknown',
              ...(parsed.type ? { type: parsed.type } : {}),
              ...(parsed.teacher ? { teacher: parsed.teacher } : {}),
              ...(parsed.classroom ? { classroom: parsed.classroom } : {}),
              isJoint: joint,
              ...(joint ? { jointGroups: coveredGroups.map(String) } : {}),
              content: parsed.content_raw,
              content_raw: parsed.content_raw,
            });
          }
        }
        // rows not covered by any vertical merge -> individual
        for (let i = 0; i < blockRows.length; i++) {
          if (rowCovered.has(blockRows[i])) continue;
          const rawC = getCellString(sh, blockRows[i], c).trim();
          const nC = rawC.replace(/\s+/g, ' ').trim();
          if (!nC || nC === '0') continue;
          const parsed = parseContent(rawC);
          if (!parsed.subject) continue;
          lessons.push({
            group: String(groups[i]), date, time: parsed.timeOverride || time,
            ...(pairNumber ? { pairNumber } : {}),
            subject: parsed.subject,
            ...(parsed.topic ? { topic: parsed.topic } : {}),
            lessonType: parsed.lessonType || 'unknown',
            ...(parsed.type ? { type: parsed.type } : {}),
            ...(parsed.teacher ? { teacher: parsed.teacher } : {}),
            ...(parsed.classroom ? { classroom: parsed.classroom } : {}),
            isJoint: false,
            content: parsed.content_raw,
            content_raw: parsed.content_raw,
          });
        }
      }
    }
  }

  const timeToMin = (t) => {
    if (!t || !t.includes('-')) return 9999;
    const m = t.split('-')[0].match(/(\d+)\.(\d+)/);
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : 9999;
  };
  const toIso = (d) => {
    const m = d.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : d;
  };
  lessons.sort((a, b) => {
    const da = toIso(a.date), db = toIso(b.date);
    if (da !== db) return da < db ? -1 : 1;
    const ta = timeToMin(a.time), tb = timeToMin(b.time);
    if (ta !== tb) return ta - tb;
    return a.group < b.group ? -1 : a.group > b.group ? 1 : 0;
  });

  const seen = new Set();
  const deduped = lessons.filter(l => {
    const key = [l.group, l.date, l.time, l.subject, l.topic || '', l.teacher || '', l.classroom || ''].join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const allGroups = [...new Set(deduped.map(l => l.group))];
  console.log(`Total: ${deduped.length}, groups: ${allGroups.join(', ')}`);
  console.log('Joint:', deduped.filter(l => l.isJoint).length);
  console.log('By group:', allGroups.map(g => `${g}: ${deduped.filter(l => l.group === g).length}`).join(', '));
  if (unresolvedCols) console.log('Unresolved date columns (no lessons attached expected):', unresolvedCols);

  fs.writeFileSync(outPath, JSON.stringify(deduped, null, 2), 'utf8');
  console.log('Written to', outPath);
}

main();
