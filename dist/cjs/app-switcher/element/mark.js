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
var mark_exports = {};
__export(mark_exports, {
  EVER_MARK_TAG: () => EVER_MARK_TAG,
  defineEverMark: () => defineEverMark
});
module.exports = __toCommonJS(mark_exports);
var import_mark = require("../../mark/index.js");
var import_base = require("./base.js");
const EVER_MARK_TAG = "ever-mark";
const MARK = [
  (0, import_base.attribute)("app"),
  (0, import_base.attribute)("from"),
  (0, import_base.attribute)("to"),
  (0, import_base.attribute)("via"),
  (0, import_base.property)("onDark"),
  (0, import_base.attribute)("size", import_base.number),
  (0, import_base.attribute)("spin", import_base.flag),
  (0, import_base.attribute)("theme"),
  (0, import_base.attribute)("weight", import_base.number),
  (0, import_base.attribute)("label")
];
function mountMarkElement(host, read) {
  let drawn = "";
  const draw = () => {
    const { label, ...rest } = read();
    const html = (0, import_mark.markHtml)({
      ...rest,
      ...label ? { title: String(label) } : {}
    });
    const asked = JSON.stringify(read());
    if (asked !== drawn) {
      host.innerHTML = html;
      drawn = asked;
    }
  };
  host.bump = () => (0, import_mark.bump)(host.querySelector("svg"));
  draw();
  return {
    update: draw,
    destroy() {
      host.innerHTML = "";
      drawn = "";
    }
  };
}
function defineEverMark() {
  return (0, import_base.defineOnce)(EVER_MARK_TAG, MARK, mountMarkElement);
}
