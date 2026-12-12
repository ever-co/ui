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
var switcher_exports = {};
__export(switcher_exports, {
  EVER_APP_SWITCHER_TAG: () => EVER_APP_SWITCHER_TAG,
  defineEverAppSwitcher: () => defineEverAppSwitcher
});
module.exports = __toCommonJS(switcher_exports);
var import_popup = require("../dom/popup.js");
var import_base = require("./base.js");
const EVER_APP_SWITCHER_TAG = "ever-app-switcher";
const SWITCHER = [
  ...import_base.SHARED,
  (0, import_base.attribute)("context"),
  // `browse-href="false"` leaves the link out.
  (0, import_base.attribute)("browseHref", (value) => value.trim().toLowerCase() === "false" ? false : value),
  (0, import_base.attribute)("intro", import_base.flag),
  (0, import_base.attribute)("cancelZone"),
  (0, import_base.attribute)("introDeferWhile"),
  (0, import_base.attribute)("markSize", import_base.number),
  (0, import_base.property)("mark"),
  (0, import_base.attribute)("triggerClass"),
  (0, import_base.attribute)("panelClass"),
  (0, import_base.attribute)("panelStyle")
];
function mountSwitcherElement(host, read, emit) {
  const options = () => ({
    ...(0, import_base.blockOptions)(read, emit),
    onOpenChange: (state) => {
      emit("ever-open-change", state);
    }
  });
  const handle = (0, import_popup.mountSwitcher)(host, options());
  host.open = () => handle.open();
  host.close = () => handle.close();
  return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}
function defineEverAppSwitcher() {
  return (0, import_base.defineOnce)(EVER_APP_SWITCHER_TAG, SWITCHER, mountSwitcherElement);
}
