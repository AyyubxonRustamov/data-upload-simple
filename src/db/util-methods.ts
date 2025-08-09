import moment from "moment";


export class DBUtilMethods {

  static insertParams(data: object) {
    const fields: string[] = [];
    const variables: any[] = [];
    const values: any[] = [];
    let indx = 1;

    for (const [key, value] of Object.entries(data)) {
      if (
        typeof value === "bigint" ||
        typeof value === "boolean" ||
        typeof value === "number" ||
        typeof value === "string" ||
        value instanceof Date ||
        value === null
      ) {
        fields.push(this.stringToSnake(key));
        variables.push(`$${indx}`);
        values.push(value);
        indx++;
      } else if (Array.isArray(value)) {
        // Agar bu yerda array ichida object kelsa handle qila olmaydi 
        fields.push(`${this.stringToSnake(key)} = $${indx}`);
        values.push(value);
        // fields.push(this.stringToSnake(key));
        // values.push(this.objListToSnake(value));
        indx++;
      } else if (typeof value == 'object') {
        fields.push(this.stringToSnake(key));
        values.push(this.objToSnake(value));
        indx++;
      }

    }

    return {
      fields,
      variables,
      values,
    };

  }

  static updateParams(data: object) {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    for (const [key, value] of Object.entries(data)) {
      if (
        typeof value === "bigint" ||
        typeof value === "boolean" ||
        typeof value === "number" ||
        typeof value === "string" ||
        value instanceof Date ||
        value === null
      ) {
        fields.push(`${this.stringToSnake(key)} = $${index}`);
        values.push(value);
        index++;
      } else if (Array.isArray(value)) {
        // Agar bu yerda array ichida object kelsa handle qila olmaydi 
        fields.push(`${this.stringToSnake(key)} = $${index}`);
        values.push(value);
        // fields.push(this.stringToSnake(key));
        // values.push(this.objListToSnake(value));
        index++;
      } else if (typeof value == 'object') {
        fields.push(this.stringToSnake(key));
        values.push(this.objToSnake(value));
        index++;
      }

    }

    return {
      fields,
      values,
      index
    };
  }


  static prepareValue(val: any, withQuoteString = true, seen: any = undefined): string {

    // null and undefined are both null for postgres
    if (val == null) {
      return "NULL";
    } else
      if (val instanceof Date) {
        return moment().format('DD.MM.YYYY HH:mm:ss');
      } else
        if (Array.isArray(val)) {
          return this.arrayString(val);
        } else
          if (typeof val === "object") {
            return this.prepareObject(val, seen);
          } else
            if (typeof val === "string") {
              return withQuoteString ? `'${val.replace(/'/g, "''")}'` : val.replace(/'/g, "''");
            }

    return val.toString();
  }


  static stringToSnake(str: string) {
    let res = "";

    res += str.toLowerCase()[0]; // Birinchi harfi Capital latter bo'lishi mumkin

    for (let i = 1; i < str.length; i++) {
      const currChar = str[i];
      const currCharLowercase = currChar.toLowerCase();

      if (currChar === currCharLowercase) {
        res += currChar;
      } else {
        res += `_${currCharLowercase}`;
      }
    }

    return res;
  }


  static stringToCamel(str: string) {
    return str.toLowerCase().replace(/([-_][a-z])/gi, ($1) => {
      return $1.toUpperCase().replace("-", "").replace("_", "");
    });
  }


  static objToSnake(obj) {
    if (
      typeof obj !== 'object' ||
      obj === null ||
      Date.parse(obj) ||
      typeof obj === "bigint" ||
      typeof obj === "boolean" ||
      typeof obj === "number" ||
      typeof obj === "string"
    ) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.objToSnake(item));
    }

    const res = {};
    for (const key of Object.keys(obj)) {

      if (Array.isArray(obj[key])) {
        res[this.stringToSnake(key)] = obj[key].map((o) => this.objToSnake(o));
      } else if (Object.prototype.hasOwnProperty.call(obj, key) && !Date.parse(obj[key])) {
        res[this.stringToSnake(key)] = this.objToSnake(obj[key]);
      } else {
        res[this.stringToSnake(key)] = obj[key];
      }
    }

    return res;
  }

  static objListToSnake(obj: any[]) {
    return obj.map((o) => this.objToSnake(o));
  }


  static objToCamel(obj) {

    if (typeof obj !== 'object' || obj === null || Date.parse(obj)) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.objToCamel(item));
    }

    const res = {};
    for (const key of Object.keys(obj)) {

      if (Array.isArray(obj[key])) {
        res[this.stringToCamel(key)] = obj[key].map((o) => this.objToCamel(o));
      } else if (Object.prototype.hasOwnProperty.call(obj, key) && !Date.parse(obj[key])) {
        res[this.stringToCamel(key)] = this.objToCamel(obj[key]);
      } else {
        res[this.stringToCamel(key)] = obj[key];
      }
    }

    return res;
  }


  static objListToCamel(arr: any[]) {
    if (!Array.isArray(arr)) return [];

    return arr.map((o) => this.objToCamel(o));

  }

  /* Private Methods */

  private static prepareObject(val: any, withSqlString: boolean, seen: any = []): string {
    if (val && typeof val.toPostgres === "function") {
      seen = seen || [];
      if (seen.indexOf(val) !== -1) {
        throw new Error('Circular reference detected while preparing "' + val + '" for query');
      }

      seen.push(val);
      return this.prepareValue(val.toPostgres(this.prepareValue), withSqlString, seen);
    }

    return JSON.stringify(val);
  }

  private static arrayString(val: readonly any[]) {
    let result = "{";
    for (let i = 0; i < val.length; i++) {
      if (i > 0) {
        result = result + ",";
      }
      if (val[i] === null || typeof val[i] === "undefined") {
        result = result + "NULL";
      } else if (Array.isArray(val[i])) {
        result = result + this.arrayString(val[i]);
      } else if (val[i] instanceof Buffer) {
        result += "\\\\x" + val[i].toString("hex");
      } else {
        result += this.escapeElement(this.prepareValue(val[i]));
      }
    }
    result = result + "}";
    return result;
  }

  private static escapeElement(elementRepresentation: string) {
    const escaped = elementRepresentation.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    return '"' + escaped + '"';
  }

}
