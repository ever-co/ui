"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var base_exports = {};
__export(base_exports, {
  SHARED: () => SHARED,
  attribute: () => attribute,
  blockOptions: () => blockOptions,
  createElementClass: () => createElementClass,
  defineOnce: () => defineOnce,
  flag: () => flag,
  list: () => list,
  number: () => number,
  property: () => property,
  text: () => text
});
module.exports = __toCommonJS(base_exports);
const text = (value) => value;
const number = (value) => value.trim() === "" || Number.isNaN(Number(value)) ? void 0 : Number(value);
const list = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);
const flag = (value) => !["false", "off", "0", "no"].includes(value.trim().toLowerCase());
const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const attribute = (name, parse = text) => ({ name, attribute: kebab(name), parse });
const property = (name) => ({ name });
const SHARED = [
  property("apps"),
  attribute("current"),
  attribute("environment"),
  attribute("links"),
  property("lines"),
  property("strings"),
  attribute("platformUrl"),
  attribute("organizationHandle"),
  attribute("settingsHref"),
  attribute("addHref"),
  attribute("unlinked"),
  attribute("exclude", list),
  property("yourApps"),
  property("prefs"),
  property("session"),
  attribute("theme")
];
function createElementClass(settings, mount) {
  class EverElement extends HTMLElement {
    constructor() {
      super(...arguments);
      this._values = /* @__PURE__ */ new Map();
      this._block = null;
      this._isQueued = false;
      this._session = null;
      this._stopSession = null;
    }
    connectedCallback() {
      for (const { name } of settings) {
        if (Object.hasOwn(this, name)) {
          const value = this[name];
          delete this[name];
          this[name] = value;
        }
      }
      this._block = mount(
        this,
        () => this._read(),
        (name, detail, cancelable = false) => this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable }))
      );
      this._watchSession();
    }
    disconnectedCallback() {
      this._stopSession?.();
      this._stopSession = null;
      this._session = null;
      this._block?.destroy();
      this._block = null;
    }
    attributeChangedCallback() {
      this._queue();
    }
    _get(setting) {
      const value = this._values.get(setting.name);
      if (value !== void 0) {
        return value;
      }
      const raw = setting.attribute ? this.getAttribute(setting.attribute) : null;
      return raw === null ? void 0 : (setting.parse ?? text)(raw);
    }
    _set(setting, value) {
      if (value === void 0 || value === null) {
        this._values.delete(setting.name);
      } else {
        this._values.set(setting.name, value);
      }
      if (setting.name === "session") {
        this._watchSession();
      }
      this._queue();
    }
    _read() {
      const options = {};
      for (const setting of settings) {
        const value = this._get(setting);
        if (value !== void 0) {
          options[setting.name] = value;
        }
      }
      return options;
    }
    // Several settings changed in one turn (a framework setting its bindings one by one) draw once.
    _queue() {
      if (!this._block || this._isQueued) {
        return;
      }
      this._isQueued = true;
      queueMicrotask(() => {
        this._isQueued = false;
        this._block?.update();
      });
    }
    // A preferences session given to the element: it is read, followed, and every change is passed on as an event.
    _watchSession() {
      const session = this._values.get("session") ?? null;
      if (session === this._session || !this.isConnected) {
        return;
      }
      this._stopSession?.();
      this._session = session;
      this._stopSession = null;
      if (!session) {
        return;
      }
      this._stopSession = session.subscribe(() => {
        this._queue();
        this.dispatchEvent(
          new CustomEvent("ever-prefs-change", { detail: session.snapshot(), bubbles: true, composed: true })
        );
      });
      if (session.snapshot().status === "idle") {
        void session.load();
      }
    }
  }
  EverElement.observedAttributes = settings.flatMap((setting) => setting.attribute ? [setting.attribute] : []);
  for (const setting of settings) {
    Object.defineProperty(EverElement.prototype, setting.name, {
      configurable: true,
      enumerable: true,
      get() {
        return this._get(setting);
      },
      set(value) {
        this._set(setting, value);
      }
    });
  }
  return EverElement;
}
function blockOptions(read, emit) {
  const { session, triggerClass, panelClass, apps, ...rest } = read();
  const options = {
    ...rest,
    apps: Array.isArray(apps) ? apps : [],
    onNavigate: (detail, event) => {
      if (!emit("ever-navigate", detail, true)) {
        event.preventDefault();
      }
    }
  };
  if (session) {
    options.prefs = session.snapshot().prefs;
  }
  if (triggerClass) {
    options.className = triggerClass;
  }
  if (panelClass) {
    options.panelClassName = panelClass;
  }
  return options;
}
function defineOnce(tag, settings, mount) {
  if (typeof customElements === "undefined" || typeof HTMLElement === "undefined") {
    return false;
  }
  if (!customElements.get(tag)) {
    customElements.define(tag, createElementClass(settings, mount));
  }
  return true;
}
