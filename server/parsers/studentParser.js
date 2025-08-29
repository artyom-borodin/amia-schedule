const XLSX = require('xlsx');

class StudentParser {
    constructor() {
        this.TIME_RANGES = [
            '8.30-9.50', '10.05-11.25', '11.40-13.00',
            '14.00-15.20', '15.35-16.55', '17.10-18.30', '18.45-20.05'
        ];
    }

    _getCellValue(sheet, r, c) {
        const cellAddress = XLSX.utils.encode_cell({ r, c });
        const cell = sheet[cellAddress];
        return cell ? (cell.w || cell.v) : undefined;
    }

    _extractYear(sheet) {
        const periodCell = sheet['E6'];
        if (periodCell && periodCell.v) {
            const match = periodCell.v.match(/(\d{4})\s*года/);
            if (match) return match[1];
        }

        const titleCell = sheet['B5'];
        if (titleCell && titleCell.v) {
            const match = titleCell.v.match(/(\d{4})\/\d{4}/);
            if (match) return match[1];
        }
        
        return new Date().getFullYear().toString();
    }

    _buildDateMapForRow(sheet, dateRowIndex, year) {
        const dateMap = new Map();
        const range = XLSX.utils.decode_range(sheet['!ref']);
        const monthRowIndex = dateRowIndex - 1;
        const monthMap = {
            'сентябрь': '09', 'октябрь': '10', 'ноябрь': '11', 'декабрь': '12',
            'январь': '01', 'февраль': '02', 'март': '03', 'апрель': '04',
            'май': '05', 'июнь': '06', 'июль': '07', 'август': '08'
        };

        let currentMonth = '';
        const effectiveYear = year;

        for (let c = range.s.c; c <= range.e.c; c++) {
            const monthCellVal = (this._getCellValue(sheet, monthRowIndex, c) || '').toLowerCase();
            if (monthMap[monthCellVal]) {
                currentMonth = monthMap[monthCellVal];
            }

            const dayCellVal = this._getCellValue(sheet, dateRowIndex, c);
            if (dayCellVal && /^\d{1,2}$/.test(dayCellVal) && currentMonth) {
                const day = dayCellVal.padStart(2, '0');
                const fullDate = `${day}.${currentMonth}.${effectiveYear}`;
                dateMap.set(c, fullDate);
            }
        }
        return dateMap;
    }

    _findMerge(sheet, r, c) {
        if (!sheet['!merges']) return null;
        for (const merge of sheet['!merges']) {
            if (r >= merge.s.r && r <= merge.e.r && c >= merge.s.c && c <= merge.e.c) {
                return merge;
            }
        }
        return null;
    }

    _addLesson(schedule, group, date, time, content) {
        if (!schedule[group]) schedule[group] = {};
        if (!schedule[group][date]) schedule[group][date] = [];
        
        const cleanedTime = time.replace(/\s/g, '');
        const isDuplicate = schedule[group][date].some(
            lesson => lesson.time === cleanedTime && lesson.content.trim() === content.trim()
        );

        if (!isDuplicate) {
            schedule[group][date].push({
                group: group.toString(),
                date: date,
                time: cleanedTime,
                content: content.trim(),
            });
        }
    }

    _timeToMinutes(timeString) {
        if (!timeString || !timeString.includes('.')) {
            return 9999;
        }
        const parts = timeString.split('.');
        const hours = parseInt(parts[0], 10);
        const minutes = parseInt(parts[1], 10);

        if (isNaN(hours) || isNaN(minutes)) {
            return 9999;
        }
        return hours * 60 + minutes;
    }

    _sortScheduleByTime(schedule) {
        for (const group in schedule) {
            for (const date in schedule[group]) {
                schedule[group][date].sort((a, b) => {
                    const timeA = this._timeToMinutes(a.time.split('-')[0]);
                    const timeB = this._timeToMinutes(b.time.split('-')[0]);
                    return timeA - timeB;
                });
            }
        }
        return schedule;
    }

    parse(workbook) {
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!sheet) return {};

        const range = XLSX.utils.decode_range(sheet['!ref']);
        const finalSchedule = {};
        const processedMerges = new Set();
        const year = this._extractYear(sheet);

        let currentBlockDateMap = new Map();
       
        let currentTime = 'не указано';

        for (let r = range.s.r; r <= range.e.r; r++) {
            const cellValueA = (this._getCellValue(sheet, r, 0) || '').toLowerCase();
            if (cellValueA.includes('числа месяца')) {
                currentBlockDateMap = this._buildDateMapForRow(sheet, r, year);
                continue;
            }

            const pairValue = this._getCellValue(sheet, r, 1);
        
            if (pairValue && /^\d$/.test(pairValue.toString().trim())) {
                const pairNumber = parseInt(pairValue, 10);
                let foundTime = null;

                for (let lookahead = 0; lookahead <= 2; lookahead++) {
                    const val1Cell = this._getCellValue(sheet, r + lookahead, 1);
                    if (val1Cell && val1Cell.toString().includes('-')) {
                        foundTime = val1Cell.toString().replace(/\s/g, '').replace(/\n/g, '');
                        break;
                    }
                    
                    const val2Cell = this._getCellValue(sheet, r + lookahead + 1, 1);
                    if (val1Cell && val2Cell && /^\d{1,2}\.\d{2}$/.test(val1Cell.trim()) && val2Cell.trim().startsWith('-')) {
                         foundTime = `${val1Cell.trim()}${val2Cell.toString().replace(/\s/g, '')}`;
                         break;
                    }
                }

                if (foundTime) {
                    currentTime = foundTime;
                } else if (this.TIME_RANGES[pairNumber - 1]) {
                    currentTime = this.TIME_RANGES[pairNumber - 1];
                } else {
                    currentTime = 'не указано';
                }
            }

            for (let c = 4; c <= range.e.c; c++) {
                const content = this._getCellValue(sheet, r, c);
                if (!content || content.toString().trim() === '0') continue;

                const date = currentBlockDateMap.get(c);
                if (!date) continue;

                const merge = this._findMerge(sheet, r, c);

                if (merge) {
                    const mergeKey = `${merge.s.r}:${merge.s.c}`;
                    if (processedMerges.has(mergeKey)) continue;
                    processedMerges.add(mergeKey);

                    const mergedContent = this._getCellValue(sheet, merge.s.r, merge.s.c);
                    const mergedDate = currentBlockDateMap.get(merge.s.c);
                    if (!mergedDate) continue;
                    
                    const mergedTime = currentTime;
                    
                    for (let mergeRow = merge.s.r; mergeRow <= merge.e.r; mergeRow++) {
                        const group = this._getCellValue(sheet, mergeRow, 2);
                        if (group && /^\d{4,}$/.test(group)) {
                            this._addLesson(finalSchedule, group, mergedDate, mergedTime, mergedContent);
                        }
                    }
                } else {
                    const group = this._getCellValue(sheet, r, 2);
                    if (group && /^\d{4,}$/.test(group)) {
                        this._addLesson(finalSchedule, group, date, currentTime, content);
                    }
                }
            }
        }

        return this._sortScheduleByTime(finalSchedule);
    }
}

module.exports = StudentParser;