import { EVER_APPS } from "./apps.generated.js";
import { EVER_APP_DRAFTS, EVER_APP_GROUPS, EVER_APPS as EVER_APPS2 } from "./apps.generated.js";
const LINE_MAX_LENGTH = 42;
function getEverApp(id) {
  return EVER_APPS.find((app) => app.id === id);
}
function lineKey(id) {
  return `apps.${id}.line`;
}
function aboutKey(id) {
  return `apps.${id}.about`;
}
function englishLines() {
  const lines = {};
  for (const app of EVER_APPS) {
    lines[lineKey(app.id)] = app.line;
  }
  return lines;
}
function everAppLinks(environment = "prod") {
  const links = {};
  for (const app of EVER_APPS) {
    const site = environment === "prod" ? app.site : app.siteEnv?.[environment] ?? app.site;
    const link = app.app?.[environment] ?? site;
    if (link) {
      links[app.id] = link;
    }
  }
  return links;
}
export {
  EVER_APPS2 as EVER_APPS,
  EVER_APP_DRAFTS,
  EVER_APP_GROUPS,
  LINE_MAX_LENGTH,
  aboutKey,
  englishLines,
  everAppLinks,
  getEverApp,
  lineKey
};
