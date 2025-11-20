const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

exports.convertAndReadWorkbook = async (fileBuffer) => {
    const tempInputPath = path.join(process.cwd(), 'temp_for_conversion.xls');
    const tempOutputPath = path.join(process.cwd(), 'temp_for_conversion.xlsx');
    const outputDir = process.cwd();

    try {
        fs.writeFileSync(tempInputPath, fileBuffer);

        const command = `soffice --headless --convert-to xlsx --outdir "${outputDir}" "${tempInputPath}"`;
      
        await new Promise((resolve, reject) => {
            exec(command, (error, stdout, stderr) => {
                if (error) {
                    return reject(new Error(stderr));
                }
                resolve(stdout);
            });
        });

        const convertedFileBuffer = fs.readFileSync(tempOutputPath);

        const workbook = XLSX.read(convertedFileBuffer, { type: 'buffer', cellDates: true });

        return workbook;
    } catch (error) {
        throw error;
    } finally {
        if (fs.existsSync(tempInputPath)) 
            fs.unlinkSync(tempInputPath);
        if (fs.existsSync(tempOutputPath)) 
            fs.unlinkSync(tempOutputPath);
    }
};