import * as fs from 'fs'
import { smaktab } from "./config";
import { flattenDiagnosticMessageText } from 'typescript';
import moment from 'moment';
import { convert } from './convert';
import { uploadSchools } from './upload/schools';

const students = JSON.parse(fs.readFileSync('smart-school-pupils.json', 'utf8'));

// === 3. Map and insert ===
async function importStudents() {
    const client = await smaktab.connect();
    let i = 0;

    try {
        console.log(`Starting import of ${students.length} students...`);
        await client.query('BEGIN');

        const insertQuery = `
            INSERT INTO data_entry (
                first_name,
                last_name,
                middle_name,
                pinfl,
                date_of_birth,
                gender,
                image_url,
                class_name,
                class_number,
                school,
                district,
                id_series
            ) VALUES
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `;

        for (i = 0; i < students.length; i++) {
            const s = students[i];

            let gender = null

            if (!s['Jinsi'].trim()) gender = null
            else if (s['Jinsi'].trim().toUpperCase() == 'ERKAK') gender = 'MALE';
            else gender = 'FEMALE'

            let birthday = null
            if (s['Tugulgan_Sanasi']) birthday = moment(s['Tugulgan_Sanasi']).format('YYYY-MM-DD')

            const values = [
                s['Familiyasi'].trim() || null,
                s['Ismi'].trim() || null,
                s['Sharifi'].trim() || null,
                s['PINFL'].trim() || null,
                birthday,
                gender,
                s['Ramsi'].trim() || null,
                s['Sinf_nomi'].trim() || null,
                s['Sinf_darajasi'] || null,
                s['Maktab'].trim() || null,
                s['Tuman'].trim() || null,
                s['Passport_seriyasi'].trim() || null
            ]

            // if (series.length > 9) {
            //     console.log(series)
            //     values.push(series.split(',')[0])
            //     values.push(series.split(',')[1])
            // } else {
            //     values.push(series)
            //     values.push('')
            // }

            await client.query(insertQuery, values);

            if (i % 100 === 0) {
                console.log(`Inserted ${i} of ${students.length}...`);
            }
        }

        await client.query('COMMIT');
        console.log('✅ Import completed successfully.');
    } catch (err) {
        await client.query('ROLLBACK');
        console.log(students[i])
        console.error('❌ Error during import:', err);
    } finally {
        client.release();
        smaktab.end();
    }
}

// importStudents();
// convert()
uploadSchools();