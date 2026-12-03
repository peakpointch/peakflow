import type { IsUnknown } from "type-fest";

// ==========================
// ====== Attribute(s) ======
// ==========================

export type Attribute<N extends string = string, T = string> = N | DatasetAttribute<N, T>;

/** Built-in kinds used by the Dataset factory methods. Custom kinds are also allowed. */
export type DatasetAttributeKind = "string" | "boolean" | "number" | "numberOrAuto";

export type DatasetAttribute<N extends string = string, T = unknown> = {
  name: N;
  type: AttributeType<T>;
  default?: T;
  kind?: DatasetAttributeKind | string;
};

export type Attributes<T extends string = string, K extends string = string> = {
  [U in T]: Attribute<K, any>;
};

export type DatasetAttributes<T extends Attributes = Attributes> = {
  [K in keyof T]: T[K] extends Attribute<infer N, infer U>
    ? IsUnknown<U> extends false
      ? DatasetAttribute<N, U>
      : DatasetAttribute<N, string>
    : never;
};

export type AttributeType<T = string> = (
  val: string | null | undefined,
  attr: DatasetAttribute<string, T>,
) => T;

// ====================
// ====== Parsed ======
// ====================

export type ParsedAttributes<T extends Attributes> = {
  [K in keyof T]: ParsedAttribute<T[K]>;
};

export type ParsedAttribute<T extends Attribute> = T extends DatasetAttribute
  ? undefined extends T["default"]
    ? IsUnknown<T> extends false
      ? ParsedAttributeValue<T>
      : string
    : NonNullable<ParsedAttributeValue<T>>
  : never;

export type ParsedAttributeValue<T extends DatasetAttribute> =
  T["type"] extends AttributeType<infer U> ? U : never;

export type AttributeAccessorMap<T extends Attributes = Attributes> = {
  [K in keyof T]: T[K] extends Attribute<infer N, infer _> ? N : never;
};

type IsAny<T> = boolean extends (T extends never ? true : false) ? true : false;

type ResolveString<T> = IsAny<T> extends true ? string : [T] extends [never] ? string : T;

// =============================
// ====== Implementations ======
// =============================

export interface DatasetOptions {
  name?: string;
  enabled?: boolean;
}

export class Dataset<T extends Attributes> {
  public attr: AttributeAccessorMap<T>;
  public definition: DatasetAttributes<T>;
  public readonly name?: string;
  public readonly enabled: boolean;

  private static readonly registry = new Set<Dataset<any>>();

  // ============================
  // ====== Initialization ======
  // ============================

  private constructor(attributes: DatasetAttributes<T>, options: DatasetOptions = {}) {
    this.attr = Attr.define(attributes as any as T);
    this.definition = attributes;
    this.name = options.name;
    this.enabled = options.enabled ?? true;

    if (this.name) {
      Dataset.registry.add(this);
    }
  }

  public static define<T extends Attributes<keyof T & string>>(
    attributes: T,
    options?: DatasetOptions,
  ): Dataset<T> {
    const definition = Object.entries(attributes).reduce(
      (acc, [key, val]: [string, Attribute<string, unknown>]) => {
        acc[key] = {
          accessor: key,
          ...Dataset.defineAttribute(val),
        };

        return acc;
      },
      {} as DatasetAttributes<T>,
    );

    return new Dataset(definition, options);
  }

  public static getRegistered(): readonly Dataset<any>[] {
    return [...Dataset.registry];
  }

  public getExampleData(): Record<string, string> {
    return Object.values(this.definition).reduce<Record<string, string>>((data, attribute) => {
      data[attribute.name] = Dataset.exampleValue(attribute);
      return data;
    }, {});
  }

  private static exampleValue(attribute: DatasetAttribute): string {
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

  public static defineAttribute<N extends string>(attr: N): DatasetAttribute<N, string>;
  public static defineAttribute<N extends string, T>(attr: Attribute<N, T>): DatasetAttribute<N, T>;
  public static defineAttribute(attr: Attribute): DatasetAttribute {
    let result: DatasetAttribute;

    if (typeof attr === "string") {
      result = {
        name: attr,
        type: Dataset.String(attr).type,
        kind: "string",
      };
    } else {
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

  public static parse<T extends Attributes>(
    element: Element,
    attributes: DatasetAttributes<T>,
  ): ParsedAttributes<T> {
    const attrArray = Object.entries(attributes);
    return attrArray.reduce((acc, [key, attr]) => {
      return {
        ...acc,
        [key]: attr.type(element.getAttribute(attr.name), attr) ?? attr.default,
      };
    }, {} as ParsedAttributes<T>);
  }

  public parse(element: Element): ParsedAttributes<T> {
    return Dataset.parse(element, this.definition);
  }

  public static getAttribute(element: Element, attr: string): string;
  public static getAttribute<T>(element: Element, attr: Attribute<string, T>): T;
  public static getAttribute<T>(element: Element, attr: Attribute<string, T>): T {
    const def = this.defineAttribute(attr);
    return def.type(element.getAttribute(def.name), def) ?? def.default;
  }

  // =============================
  // ====== Attribute Types ======
  // =============================

  static String<T extends string = never, N extends string = string>(
    name: N,
    defaultValue?: T,
  ): DatasetAttribute<N, ResolveString<T>> {
    return {
      name,
      default: defaultValue as unknown as ResolveString<T>,
      kind: "string",
      type: (val, attr) => (val ?? attr.default ?? "") as unknown as ResolveString<T>,
    };
  }

  static Boolean<N extends string>(name: N, defaultValue?: boolean): DatasetAttribute<N, boolean> {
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

        if (val === "true") return true;
        if (val === "false") return false;

        throw new TypeError(`Attribute "${attr.name}" is not boolean`);
      },
    };
  }

  static Number<N extends string>(name: N, defaultValue?: number): DatasetAttribute<N, number> {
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

  static NumberOrAuto<N extends string>(
    name: N,
    defaultValue?: number | "auto",
  ): DatasetAttribute<N, number | "auto"> {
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

export class Attr {
  public static define<T extends Attributes>(attributes: T): AttributeAccessorMap<T> {
    const attr = Object.entries(attributes).reduce((acc, [key, attr]) => {
      return {
        ...acc,
        [key]: typeof attr === "string" ? attr : attr.name,
      };
    }, {} as AttributeAccessorMap<T>);

    return attr;
  }
}
