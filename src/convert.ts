import { smaktab } from "./config";
import { DBUtilMethods } from "./db/util-methods";
import { isCyrill, isLatin, textCyrlToLatin } from "./text-converter-latin-cyril";
import { EntryStudent, OldStudent } from "./types";

export async function convert() {
    const db = await smaktab.connect()
    const schoolNo = 'cd29e367-1bf9-4e74-982b-b9df279cd06c'
    const query = `
        select 
--            c.id,
--            c.title,
--            c.order,
--            g.id as group_id,
--            g.title as g_title,
--            s.id as student_id,
--            s.first_name,
--            d.first_name,
--            s.last_name,
--            d.last_name
            s.*
        from years y
        inner join quarters q on q.year_id = y.id and current_date between q.start_date and q.end_date and not q.is_deleted
        inner join classes c on c.year_id = y.id and not c.is_deleted
        inner join groups g on g.class_id = c.id and g.quarter_id = q.id and g.type = 'MAIN' and not g.is_deleted
        inner join student_groups sg on sg.group_id = g.id and not sg.is_deleted
        inner join students s on s.id = sg.student_id and not s.is_deleted
        where 
--            y.school_id = $1
            current_date between y.start_date and y.end_date 
            and c.order = 11
            and not y.is_deleted
        order by c.id, g.id
    `

    const updateQuery = `
        UPDATE students 
        SET
            c_first_name = $1,
            c_last_name = $2
        WHERE
            id = $3
    `

    let i = 0;
    const result = await db.query(query)
    const students = DBUtilMethods.objListToCamel(result.rows) as OldStudent[]
    console.log('Students count: ', students.length)

    try {
        await db.query('BEGIN');

        for (i = 0; i < students.length; i++) {

            const student = students[i]
            // if (!student.firstName || !student.lastName) {
            //     console.log('Skipping cause of firstname or lastname is null')
            //     continue
            // }

            // if (isLatin(student.firstName) && isLatin(student.lastName)) {
            //     console.log('LATIN', student.firstName, student.lastName)
            //     continue
            // }

            let firstName = student.firstName.toUpperCase().trim(), lastName = student.lastName.toUpperCase().trim();

            if (isCyrill(student.firstName))
                firstName = textCyrlToLatin(student.firstName).toUpperCase().trim()

            if (isCyrill(student.lastName))
                lastName = textCyrlToLatin(student.lastName).toUpperCase().trim()

            // console.log('CONVERTED', firstName, lastName)

            const result = await db.query(updateQuery, [firstName, lastName, student.id])
            
            if (i % 100 === 0) {
                console.log(`Updated ${i} of ${students.length}...`);
            }
        }

        await db.query('COMMIT');
        console.log('✅ Import completed successfully.');
    } catch (err) {
        await db.query('ROLLBACK');
        console.log(students[i])
        console.error('❌ Error during import:', err);
    } finally {
        db.release();
        smaktab.end();
    }
}