import { deepFreeze } from "../../freeze.js";
const EVER_PAY = /* @__PURE__ */ deepFreeze({
  "id": "pay",
  "shortName": "Pay",
  "name": "Ever Pay",
  "line": "Payments that stream by the second",
  "site": "https://pay.ever.co",
  "siteEnv": {
    "stage": "https://pay-stage.ever.co",
    "dev": "https://pay-dev.ever.co"
  },
  "app": {
    "prod": "https://pay-app.ever.co",
    "stage": "https://pay-app-stage.ever.co",
    "dev": "https://pay-app-dev.ever.co"
  },
  "status": "soon",
  "group": "main",
  "figure": {
    "slot": "magenta-3",
    "from": "#890094",
    "to": "#4D0054",
    "onDark": {
      "from": "#F89EFF",
      "to": "#EF2BFF"
    }
  },
  "tile": {
    "bg": "#00261E",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
export {
  EVER_PAY
};
