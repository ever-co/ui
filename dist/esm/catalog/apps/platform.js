import { deepFreeze } from "../../freeze.js";
const EVER_PLATFORM = /* @__PURE__ */ deepFreeze({
  "id": "platform",
  "shortName": "Platform",
  "name": "Ever Platform",
  "line": "One account for every Ever app",
  "site": "https://ever.co",
  "siteEnv": {
    "stage": "https://website-stage.ever.co",
    "dev": "https://website-dev.ever.co"
  },
  "app": {
    "prod": "https://app.ever.co",
    "stage": "https://app-stage.ever.co",
    "dev": "https://app-dev.ever.co"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "platform",
    "from": "#FF1CF7",
    "to": "#00F0FF"
  },
  "tile": {
    "bg": "#000000",
    "border": "rgba(255,255,255,0.18)",
    "figure": "gradient"
  }
});
export {
  EVER_PLATFORM
};
