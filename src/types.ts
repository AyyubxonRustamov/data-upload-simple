export enum GENDER_ENUM {
    'MALE',
    'FEMALE'
}


export interface EntryStudent {
    firstName: string
    lastName: string;
    middleName: string;
    pinfl: string;
    dateOfBirth: string;
    gender: GENDER_ENUM;
    imageUrl: string;
    className: string;
    classNumber: number;
    school: number;
    district: string;
    idSeries: string;
}

export interface OldStudent {
    id: string;
    firstName: string
    lastName: string;
}