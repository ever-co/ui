import { mountSettings } from "../dom/settings.js";
import { EMPTY_PREFS } from "../prefs.js";
import {
  attribute,
  blockOptions,
  defineOnce,
  list,
  number,
  property,
  SHARED
} from "./base.js";
const EVER_APPS_SETTINGS_TAG = "ever-apps-settings";
const SETTINGS = [
  ...SHARED,
  property("settingsStrings"),
  attribute("status"),
  attribute("placements", list),
  attribute("defaultPlacement"),
  attribute("docsHref"),
  property("about"),
  attribute("parts", list),
  attribute("headingLevel", number)
];
function mountSettingsElement(host, read, emit) {
  const options = () => {
    const session = read().session ?? null;
    const base = blockOptions(read, emit);
    const shown = () => base.prefs ?? EMPTY_PREFS;
    return {
      ...base,
      ...session ? { status: session.snapshot().status } : {},
      // With a session the change is stored through it, and the session's own change is the event. Without one
      // the event carries the changed set: the host stores it and sets `prefs`.
      onChange: (change, what) => {
        if (session) {
          session.update(change).catch(() => {
          });
        } else {
          emit("ever-prefs-change", { prefs: change(shown()), what });
        }
      },
      onReset: () => {
        if (session) {
          session.reset().catch(() => {
          });
        } else {
          emit("ever-prefs-change", { prefs: { ...EMPTY_PREFS, version: shown().version }, what: { kind: "reset" } });
        }
      }
    };
  };
  const handle = mountSettings(host, options());
  return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}
function defineEverAppsSettings() {
  return defineOnce(EVER_APPS_SETTINGS_TAG, SETTINGS, mountSettingsElement);
}
export {
  EVER_APPS_SETTINGS_TAG,
  defineEverAppsSettings
};
