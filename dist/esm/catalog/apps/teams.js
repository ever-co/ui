import { deepFreeze } from "../../freeze.js";
const EVER_TEAMS = /* @__PURE__ */ deepFreeze({
  "id": "teams",
  "shortName": "Teams",
  "name": "Ever Teams",
  "line": "Work and project management",
  "site": "https://ever.team",
  "siteEnv": {
    "stage": "https://website-stage.ever.team",
    "dev": "https://website-dev.ever.team"
  },
  "app": {
    "prod": "https://app.ever.team",
    "stage": "https://stage.ever.team",
    "dev": "https://demo.ever.team"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "violet-1",
    "from": "#AF86FF",
    "to": "#994FFF"
  },
  "tile": {
    "bg": "#001C1C",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
export {
  EVER_TEAMS
};
