import { Dataset } from "../selector/index.js";
type CMSSelectElement = "source" | "target" | "option";
type OnChangeCallback = () => void;
interface CMSSelectOptions {
    id: string;
}
export declare class CMSSelect {
    opts: CMSSelectOptions;
    id: string;
    source: HTMLElement;
    targets: HTMLSelectElement[];
    values: string[];
    waitEvent: string;
    static dataset: Dataset<{
        id: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-id", string>;
        element: import("../selector/attributes.js").DatasetAttribute<string, CMSSelectElement>;
        prefix: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-prefix", string>;
        value: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-value", string>;
        wait: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-wait", string>;
        status: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-status", string>;
    }>;
    static attr: import("../selector/attributes.js").AttributeAccessorMap<{
        id: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-id", string>;
        element: import("../selector/attributes.js").DatasetAttribute<string, CMSSelectElement>;
        prefix: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-prefix", string>;
        value: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-value", string>;
        wait: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-wait", string>;
        status: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-status", string>;
    }>;
    attr: import("../selector/attributes.js").AttributeAccessorMap<{
        id: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-id", string>;
        element: import("../selector/attributes.js").DatasetAttribute<string, CMSSelectElement>;
        prefix: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-prefix", string>;
        value: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-value", string>;
        wait: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-wait", string>;
        status: import("../selector/attributes.js").DatasetAttribute<"data-cms-select-status", string>;
    }>;
    private onChangeCallbacks;
    constructor(component: string | HTMLElement, options?: Partial<CMSSelectOptions>);
    private static attributeSelector;
    /**
     * Static selector
     */
    static selector(element: CMSSelectElement, instance?: string): string;
    /**
     * Instance selector
     */
    selector(element: CMSSelectElement, local?: boolean): string;
    static initializeAll(): void;
    static createOption(value: string): HTMLOptionElement;
    static insertOptions(targets: HTMLSelectElement | HTMLSelectElement[], values: string[]): void;
    static clearOptions(targets: HTMLSelectElement | HTMLSelectElement[], keepEmpty: boolean): void;
    /**
     * @param graceful Whether to throw an error if the wait event is invalid.
     * @returns A boolean indicating whether the wait event was initialized successfully.
     */
    initWaitEvent(graceful?: boolean): boolean;
    readValues(): void;
    insertOptions(): void;
    getSelectValue(item: HTMLElement): string;
    private initOnChange;
    onChange(name: string, callback: OnChangeCallback): void;
    clearOnChange(name: string): void;
    triggerOnChange(): void;
}
export {};
