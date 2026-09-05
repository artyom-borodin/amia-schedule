const XLSX = require('xlsx');

class TeacherParser {
    constructor() {
        this.TIME_RANGES = [
            '8.30-9.50',
            '10.00-11.20',
            '11.30-12.50',
            '14.20-15.40',
            '15.50-17.10',
            '17.20-18.40',
            '18.50-20.10',
            '20.20-21.40'
        ];
        this.CPK_TIME_RANGES = [
            '8.40-10.00',
            '10.15-11.35',
            '11.50-13.10',
            '14.30-15.50',
            '16.05-17.25',
            '17.40-19.00',
            '19.15-20.35',
            '20.50-22.10'
        ];
    }

    getTimeByPairNumber(pairNumber, content = '') {
        const timeRanges = (content || '').toUpperCase().includes('ЦПК')
            ? this.CPK_TIME_RANGES
            : this.TIME_RANGES;
        return timeRanges[pairNumber - 1] || null;
    }

    parse(workbook) {
        const finalSchedule = {};

        for (const sheetName of workbook.SheetNames) {
            if (!/^\d{1,2}.*н$/i.test(sheetName)) continue;

            const sheet = workbook.Sheets[sheetName];
            const range = XLSX.utils.decode_range(sheet['!ref']);

            const teachers = new Map();
            for (let r = 4; r <= range.e.r; r++) {
                const cell = sheet[XLSX.utils.encode_cell({ r, c: 3 })];
                if (cell && cell.v && typeof cell.v === 'string') {
                    const teacherName = cell.v.trim();
                    if (teacherName && teacherName !== '..........') {
                        teachers.set(r, teacherName);
                    }
                }
            }

            const dateColumns = new Map();
            let lastKnownDate = null;

            for (let c = 4; c <= range.e.c; c++) {
                const dateCell = sheet[XLSX.utils.encode_cell({ r: 2, c })];

                if (dateCell && dateCell.t === 'd' && dateCell.v) {
                    const dateObj = dateCell.v; 
                    
                    if (dateObj instanceof Date) {
                        const year = dateObj.getFullYear();
                        const month = dateObj.getMonth() + 1;
                        const day = dateObj.getDate();
                        
                        lastKnownDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    }
                }

                if (lastKnownDate) {
                    dateColumns.set(c, lastKnownDate);
                }
            }
            
            const pairNumbers = new Map();
            for (let c = 4; c <= range.e.c; c++) {
                const cell = sheet[XLSX.utils.encode_cell({ r: 3, c })];
                if (cell && /^[1-8]$/.test(String(cell.v).trim())) {
                    pairNumbers.set(c, parseInt(String(cell.v).trim()));
                }
            }

            for (const [rowIndex, teacherName] of teachers.entries()) {
                for (let c = 4; c <= range.e.c; c++) {
                    const cell = sheet[XLSX.utils.encode_cell({ r: rowIndex, c })];
                    const value = cell ? XLSX.utils.format_cell(cell).trim() : '';
                    
                    if (value && value !== '0') {
                        const date = dateColumns.get(c);
                        const pairNum = pairNumbers.get(c);
                        
                        if (date && pairNum) {
                            const time = this.getTimeByPairNumber(pairNum, value);
                            if (!time) continue;

                            if (!finalSchedule[teacherName]) {
                                finalSchedule[teacherName] = {};
                            }
                            if (!finalSchedule[teacherName][date]) {
                                finalSchedule[teacherName][date] = [];
                            }

                            finalSchedule[teacherName][date].push({
                                date: date,
                                time: time,
                                content: value
                            });
                        }
                    }
                }
            }
        }

        return finalSchedule;
    }
}

module.exports = TeacherParser;