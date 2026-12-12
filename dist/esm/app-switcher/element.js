import { defineEverMark } from "./element/mark.js";
import { defineEverAppRail } from "./element/rail.js";
import { defineEverAppSwitcher } from "./element/switcher.js";
function defineEverElements() {
  const isMarkDefined = defineEverMark();
  const isSwitcherDefined = defineEverAppSwitcher();
  return defineEverAppRail() && isMarkDefined && isSwitcherDefined;
}
import { defineEverMark as defineEverMark2, EVER_MARK_TAG } from "./element/mark.js";
import { defineEverAppRail as defineEverAppRail2, EVER_APP_RAIL_TAG } from "./element/rail.js";
import { defineEverAppsSettings, EVER_APPS_SETTINGS_TAG } from "./element/settings.js";
import { defineEverAppSwitcher as defineEverAppSwitcher2, EVER_APP_SWITCHER_TAG } from "./element/switcher.js";
import { defineEverAppTile, EVER_APP_TILE_TAG } from "./element/tile.js";
export {
  EVER_APPS_SETTINGS_TAG,
  EVER_APP_RAIL_TAG,
  EVER_APP_SWITCHER_TAG,
  EVER_APP_TILE_TAG,
  EVER_MARK_TAG,
  defineEverAppRail2 as defineEverAppRail,
  defineEverAppSwitcher2 as defineEverAppSwitcher,
  defineEverAppTile,
  defineEverAppsSettings,
  defineEverElements,
  defineEverMark2 as defineEverMark
};
