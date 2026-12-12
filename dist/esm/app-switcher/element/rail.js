import { mountRail } from "../dom/rail.js";
import { blockOptions, defineOnce, SHARED } from "./base.js";
const EVER_APP_RAIL_TAG = "ever-app-rail";
function mountRailElement(host, read, emit) {
  const options = () => blockOptions(read, emit);
  const handle = mountRail(host, options());
  return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}
function defineEverAppRail() {
  return defineOnce(EVER_APP_RAIL_TAG, SHARED, mountRailElement);
}
export {
  EVER_APP_RAIL_TAG,
  defineEverAppRail
};
