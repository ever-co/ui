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
var settings_strings_exports = {};
__export(settings_strings_exports, {
  SETTINGS_STRINGS_EN: () => SETTINGS_STRINGS_EN,
  fillString: () => fillString
});
module.exports = __toCommonJS(settings_strings_exports);
const SETTINGS_STRINGS_EN = {
  listTitle: "Your switcher",
  listHelp: "Choose the apps your switcher shows, pin the ones you use most and put them in your own order.",
  offline: "Your saved settings could not be loaded. What you change now is kept in this browser only, until they load again.",
  show: "Show",
  showName: "Show {name}",
  showCurrent: "The app you are in is always shown.",
  pin: "Pin",
  pinName: "Pin {name}",
  pinLimit: "You can pin up to {count} apps. Unpin one first.",
  pinHidden: "Show the app to pin it.",
  reorderName: "Reorder {name}",
  reorderHint: "Drag to reorder, or press the Up or Down arrow key.",
  moveUpName: "Move {name} up",
  moveDownName: "Move {name} down",
  moved: "{name} moved to place {position} of {count}.",
  youAreHere: "You are here",
  details: "Details",
  detailsName: "Details of {name}",
  status: "Status",
  statusLive: "Available",
  statusBeta: "Beta",
  statusSoon: "Coming soon",
  openApp: "Open app",
  website: "Website",
  close: "Close",
  placementTitle: "Where it shows",
  placementHelp: "The place of the switcher in this app.",
  placementSidebar: "Sidebar",
  placementSidebarLine: "At the top of the sidebar",
  placementHeader: "Top bar",
  placementHeaderLine: "In the bar across the top",
  placementRail: "Left bar",
  placementRailLine: "A narrow bar on the left edge, one tile for each app",
  addTitle: "Add an app",
  addTextPlatform: "An app is a tool of your own that runs beside the Ever apps. You create it in Ever Platform, and it gets its own tile in your switcher.",
  addTextHere: "An app is a tool of your own that runs beside the ones listed here. Once added, it gets its own tile in your switcher.",
  addButton: "Add an app",
  docsLink: "How apps are created",
  resetTitle: "Reset to default",
  resetHelp: "Shows every app again in the original order, with nothing pinned, and puts the switcher back in its usual place.",
  resetButton: "Reset to default",
  resetConfirm: "Reset your switcher?",
  resetYes: "Reset",
  resetNo: "Cancel",
  resetDone: "Your switcher is back to default."
};
function fillString(template, values) {
  return template.replace(/\{(\w+)\}/g, (whole, key) => key in values ? String(values[key]) : whole);
}
