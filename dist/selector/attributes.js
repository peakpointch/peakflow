export class Dataset {
    // ============================
    // ====== Initialization ======
    // ============================
    constructor(attributes, options = {}) {
        this.attr = Attr.define(attributes);
        this.definition = attributes;
        this.name = options.name;
        this.enabled = options.enabled ?? true;
        if (this.name) {
            Dataset.registry.add(this);
        }
    }
    static define(attributes, options) {
        const definition = Object.entries(attributes).reduce((acc, [key, val]) => {
            acc[key] = {
                accessor: key,
                ...Dataset.defineAttribute(val),
            };
            return acc;
        }, {});
        return new Dataset(definition, options);
    }
    static getRegistered() {
        return [...Dataset.registry];
    }
    getExampleData() {
        return Object.values(this.definition).reduce((data, attribute) => {
            data[attribute.name] = Dataset.exampleValue(attribute);
            return data;
        }, {});
    }
    static exampleValue(attribute) {
        if (attribute.default !== undefined && attribute.default !== null) {
            return String(attribute.default);
        }
        switch (attribute.kind) {
            case "boolean":
                return "true";
            case "number":
                return "0";
            case "numberOrAuto":
                return "auto";
            default:
                return "value";
        }
    }
    static defineAttribute(attr) {
        let result;
        if (typeof attr === "string") {
            result = {
                name: attr,
                type: Dataset.String(attr).type,
                kind: "string",
            };
        }
        else {
            result = {
                name: attr.name,
                type: attr.type || Dataset.String(attr.name).type,
                default: attr.default,
                kind: attr.kind,
            };
        }
        return result;
    }
    // ===========================
    // ====== Parsing Logic ======
    // ===========================
    static parse(element, attributes) {
        const attrArray = Object.entries(attributes);
        return attrArray.reduce((acc, [key, attr]) => {
            return {
                ...acc,
                [key]: attr.type(element.getAttribute(attr.name), attr) ?? attr.default,
            };
        }, {});
    }
    parse(element) {
        return Dataset.parse(element, this.definition);
    }
    static getAttribute(element, attr) {
        const def = this.defineAttribute(attr);
        return def.type(element.getAttribute(def.name), def) ?? def.default;
    }
    // =============================
    // ====== Attribute Types ======
    // =============================
    static String(name, defaultValue) {
        return {
            name,
            default: defaultValue,
            kind: "string",
            type: (val, attr) => (val ?? attr.default ?? ""),
        };
    }
    static Boolean(name, defaultValue) {
        return {
            name,
            default: defaultValue,
            kind: "boolean",
            type: (val, attr) => {
                if (val === null) {
                    return attr.default ?? false;
                }
                val = val.trim();
                if (val === "") {
                    return attr.default ?? true;
                }
                if (val === "true")
                    return true;
                if (val === "false")
                    return false;
                throw new TypeError(`Attribute "${attr.name}" is not boolean`);
            },
        };
    }
    static Number(name, defaultValue) {
        return {
            name,
            default: defaultValue,
            kind: "number",
            type: (val, attr) => {
                const n = parseFloat(val);
                return !isNaN(n) ? n : attr.default;
            },
        };
    }
    static NumberOrAuto(name, defaultValue) {
        return {
            name,
            default: defaultValue,
            kind: "numberOrAuto",
            type: (val, attr) => {
                const n = parseFloat(val);
                return val === "auto" ? "auto" : !isNaN(n) ? n : attr.default;
            },
        };
    }
}
Dataset.registry = new Set();
export class Attr {
    static define(attributes) {
        const attr = Object.entries(attributes).reduce((acc, [key, attr]) => {
            return {
                ...acc,
                [key]: typeof attr === "string" ? attr : attr.name,
            };
        }, {});
        return attr;
    }
}
