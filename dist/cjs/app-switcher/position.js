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
var position_exports = {};
__export(position_exports, {
  PANEL_GAP: () => PANEL_GAP,
  PANEL_MARGIN_X: () => PANEL_MARGIN_X,
  PANEL_PADDING: () => PANEL_PADDING,
  placePanel: () => placePanel
});
module.exports = __toCommonJS(position_exports);
const PANEL_GAP = 8;
const PANEL_PADDING = 8;
const PANEL_MARGIN_X = 12;
const MIN_USEFUL_HEIGHT = 220;
function placePanel(trigger, viewport, panel) {
  const maxLeft = Math.max(PANEL_MARGIN_X, viewport.width - panel.width - PANEL_MARGIN_X);
  const left = Math.min(Math.max(PANEL_MARGIN_X, trigger.left), maxLeft);
  const below = viewport.height - trigger.bottom - PANEL_GAP - PANEL_PADDING;
  const above = trigger.top - PANEL_GAP - PANEL_PADDING;
  const side = below < MIN_USEFUL_HEIGHT && above > below ? "top" : "bottom";
  const maxHeight = Math.max(120, side === "bottom" ? below : above);
  const height = Math.min(panel.height, maxHeight);
  const top = side === "bottom" ? trigger.bottom + PANEL_GAP : trigger.top - PANEL_GAP - height;
  const centerX = trigger.left + trigger.width / 2;
  const centerY = trigger.top + trigger.height / 2;
  const anchored = trigger.bottom > 0 && trigger.top < viewport.height && trigger.right > 0 && trigger.left < viewport.width;
  return { left, top, maxHeight, originX: centerX - left, originY: centerY - top, side, anchored };
}
