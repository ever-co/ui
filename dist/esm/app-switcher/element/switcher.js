import { mountSwitcher } from "../dom/popup.js";
import {
  attribute,
  blockOptions,
  defineOnce,
  flag,
  number,
  property,
  SHARED
} from "./base.js";
const EVER_APP_SWITCHER_TAG = "ever-app-switcher";
const SWITCHER = [
  ...SHARED,
  attribute("context"),
  // `browse-href="false"` leaves the link out.
  attribute("browseHref", (value) => value.trim().toLowerCase() === "false" ? false : value),
  attribute("intro", flag),
  attribute("cancelZone"),
  attribute("introDeferWhile"),
  attribute("markSize", number),
  property("mark"),
  attribute("triggerClass"),
  attribute("panelClass"),
  attribute("panelStyle")
];
function mountSwitcherElement(host, read, emit) {
  const options = () => ({
    ...blockOptions(read, emit),
    onOpenChange: (state) => {
      emit("ever-open-change", state);
    }
  });
  const handle = mountSwitcher(host, options());
  host.open = () => handle.open();
  host.close = () => handle.close();
  return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}
function defineEverAppSwitcher() {
  return defineOnce(EVER_APP_SWITCHER_TAG, SWITCHER, mountSwitcherElement);
}
export {
  EVER_APP_SWITCHER_TAG,
  defineEverAppSwitcher
};
