import Selector, { Dataset } from "../selector/index.js";
import { getAllElements, getElement } from "../utils/getelements.js";

type CMSSelectElement = "source" | "target" | "option";
type OnChangeCallback = () => void;

interface CMSSelectOptions {
  id: string;
}

export class CMSSelect {
  public opts: CMSSelectOptions = {
    id: undefined,
  };
  public id: string;
  public source: HTMLElement;
  public targets: HTMLSelectElement[];
  public values: string[];
  public waitEvent: string;
  public static dataset = Dataset.define(
    {
      id: Dataset.String("data-cms-select-id"),
      element: Dataset.String<CMSSelectElement>("data-cms-select-element"),
      prefix: Dataset.String("data-cms-select-prefix"),
      value: Dataset.String("data-cms-select-value"),
      wait: Dataset.String("data-cms-select-wait"),
      status: Dataset.String("data-cms-select-status"),
    },
    { name: "CMS Select" },
  );
  public static attr = CMSSelect.dataset.attr;
  public attr = CMSSelect.attr;

  private onChangeCallbacks: Map<string, OnChangeCallback> = new Map();

  constructor(component: string | HTMLElement, options: Partial<CMSSelectOptions> = {}) {
    try {
      this.source = getElement(component);

      if (!this.source) {
        throw new Error(`Source list element is not defined.`);
      }

      // Get and set id
      this.opts = { id: options.id ?? this.opts.id };
      this.id = this.opts.id || this.source.getAttribute(this.attr.id);
      this.source.setAttribute(this.attr.id, this.opts.id);

      this.waitEvent = this.source.dataset.formSelectWait || null;
      this.targets = getAllElements<HTMLSelectElement>(this.selector("target"));
      this.readValues();
      this.initOnChange();
    } catch (e) {
      console.error(`Failed to create CMSSelect instance: ${e.message}`);
    }
  }

  private static attributeSelector = Selector.attr<CMSSelectElement>("data-cms-select-element");

  /**
   * Static selector
   */
  public static selector(element: CMSSelectElement, instance?: string): string {
    const base = CMSSelect.attributeSelector(element);
    const instanceSelector = instance ? `[${CMSSelect.attr.id}="${instance}"]` : "";

    if (element === "option") {
      return `${instanceSelector} ${base}`.trim();
    } else {
      return `${base}${instanceSelector}`;
    }
  }

  /**
   * Instance selector
   */
  public selector(element: CMSSelectElement, local = true): string {
    return local ? CMSSelect.selector(element, this.id) : CMSSelect.selector(element);
  }

  public static initializeAll(): void {
    try {
      const sourceLists = getAllElements(CMSSelect.selector("source"));
      sourceLists.forEach((list) => {
        const cmsSelect = new CMSSelect(list);
        if (cmsSelect.initWaitEvent(true)) return;
        cmsSelect.insertOptions();
      });
    } catch (e) {
      console.error(`Failed to initialize all CMS select components: ${e.message}`);
    }
  }

  public static createOption(value: string): HTMLOptionElement {
    const optionElement = document.createElement("option");
    optionElement.setAttribute("value", value);
    optionElement.innerText = value;

    return optionElement;
  }

  public static insertOptions(targets: HTMLSelectElement | HTMLSelectElement[], values: string[]) {
    const targetList = getAllElements<HTMLSelectElement>(targets, { single: true });
    values.forEach((val) => {
      if (val) {
        const option = CMSSelect.createOption(val);
        targetList.forEach((target) => target.appendChild(option));
      } else {
        console.warn("CMS select: skip empty option");
      }
    });
  }

  public static clearOptions(
    targets: HTMLSelectElement | HTMLSelectElement[],
    keepEmpty: boolean,
  ): void {
    const targetList = getAllElements<HTMLSelectElement>(targets, { single: true });
    targetList.forEach((target) => {
      let options = Array.from(target.querySelectorAll("option"));
      if (keepEmpty) options = options.filter((option) => Boolean(option.value));
      options.forEach((option) => option.remove());
    });
  }

  /**
   * @param graceful Whether to throw an error if the wait event is invalid.
   * @returns A boolean indicating whether the wait event was initialized successfully.
   */
  public initWaitEvent(graceful: boolean = false): boolean {
    if (this.waitEvent) {
      this.source.addEventListener(this.waitEvent, () => {
        this.insertOptions();
      });
      return true;
    } else {
      const message = `The wait event name "${this.waitEvent}" is invalid.`;
      if (graceful) return false;
      throw new Error(message);
    }
  }

  public readValues(): void {
    this.values = [];
    const optionElements = this.source.querySelectorAll<HTMLElement>(CMSSelect.selector("option"));
    optionElements.forEach((element) => {
      this.values.push(this.getSelectValue(element));
    });
  }

  public insertOptions() {
    CMSSelect.insertOptions(this.targets, this.values);
  }

  public getSelectValue(item: HTMLElement) {
    const prefix = item.getAttribute(this.attr.prefix) || "";
    const value = item.getAttribute(this.attr.value) || "";

    const optionValue = prefix ? `${prefix} ${value}` : value;
    return optionValue;
  }

  private initOnChange(): void {
    this.targets.forEach((target) => {
      target.addEventListener("change", () => {
        this.triggerOnChange();
      });
    });
  }

  public onChange(name: string, callback: OnChangeCallback): void {
    this.onChangeCallbacks.set(name, callback);
  }

  public clearOnChange(name: string): void {
    this.onChangeCallbacks.delete(name);
  }

  public triggerOnChange(): void {
    for (const callback of this.onChangeCallbacks.values()) {
      callback();
    }
  }
}
