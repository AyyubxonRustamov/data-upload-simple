import { Pool } from "pg";


export const smaktab = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'smaktab',
    password: 'Ayyub0906',
    port: 5432,
});


// export const smaktab = new Pool({
//     user: 'postgres',
//     host: 'localhost',
//     database: 'smaktab',
//     password: 'postgres',
//     port: 5432
// })

export const maktab = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'maktab',
    password: 'Ayyub0906',
    port: 5432
})
