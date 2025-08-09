import { maktab, smaktab } from "../config";

export async function uploadSchools() {

    const smaktabDb = await smaktab.connect();
    const maktabDb = await maktab.connect();
    const schoolNumbers = (await smaktabDb.query(`select school from data_entry group by school order by school`)).rows as { school: number }[];
    let i = 0;

    const schoolExistsQuery = `
        select
            *
        from schools
        where school_number = $1 and district_id = 165 and deleted_at is null;
    `;

    const createQuery = `
        insert into schools (school_number, name, address, district_id)
        values ($1, concat($1, '-maktab'), 'Olmazor tumani', 165);
    `

    const updateQuery = `
        update schools 
        set
            name = concat($1, '-maktab'),
            address = 'Olmazor tumani',
        WHERE 
            school_number = $1
            and district_id = 165;
    `
    try {
        await maktabDb.query('BEGIN;');

        console.log(schoolNumbers[0])

        let updated = 0
        let inserted = 0;


        for (i = 0; i < schoolNumbers.length; i++) {
            const exists = await maktabDb.query(schoolExistsQuery, [schoolNumbers[i].school])

            if (exists) {
                await maktabDb.query(updateQuery, [schoolNumbers[i].school])
                updated++
                continue
            }

            await maktabDb.query(createQuery, [schoolNumbers[0].school])
            inserted++
        }

        await maktabDb.query('COMMIT;')
        console.log('✅ Import completed successfully.');
    } catch (err) {
        await maktabDb.query('ROLLBACK');
        console.error('❌ Error during import:', err);
    } finally {
        maktabDb.release();
        smaktab.end();
    }

}