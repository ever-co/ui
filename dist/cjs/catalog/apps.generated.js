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
var apps_generated_exports = {};
__export(apps_generated_exports, {
  EVER_APPS: () => EVER_APPS,
  EVER_APP_DRAFTS: () => EVER_APP_DRAFTS,
  EVER_APP_GROUPS: () => EVER_APP_GROUPS
});
module.exports = __toCommonJS(apps_generated_exports);
var import_freeze = require("../freeze.js");
const EVER_APPS = /* @__PURE__ */ (0, import_freeze.deepFreeze)([
  {
    "id": "si",
    "shortName": "SI",
    "name": "Ever SI",
    "line": "Shared intelligence for every company",
    "site": "https://ever.si",
    "status": "soon",
    "group": "main",
    "figure": {
      "slot": "magenta-4",
      "from": "#640062",
      "to": "#240024",
      "onDark": {
        "from": "#FFC8FA",
        "to": "#FF75F9"
      }
    },
    "tile": {
      "bg": "#000B2F",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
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
  },
  {
    "id": "works",
    "shortName": "Works",
    "name": "Ever Works",
    "line": "AI agents that run your business",
    "site": "https://ever.works",
    "siteEnv": {
      "stage": "https://website-stage.ever.works",
      "dev": "https://website-dev.ever.works"
    },
    "app": {
      "prod": "https://app.ever.works",
      "stage": "https://app-stage.ever.works",
      "dev": "https://app-dev.ever.works"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "pink-1",
      "from": "#FF4CC7",
      "to": "#D900A5"
    },
    "tile": {
      "bg": "#2A152B",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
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
  },
  {
    "id": "gauzy",
    "shortName": "Gauzy",
    "name": "Ever Gauzy",
    "line": "ERP, CRM and HR in one app",
    "site": "https://gauzy.co",
    "siteEnv": {
      "stage": "https://website-stage.gauzy.co",
      "dev": "https://website-dev.gauzy.co"
    },
    "app": {
      "prod": "https://app.gauzy.co",
      "stage": "https://stage.gauzy.co",
      "dev": "https://demo.gauzy.co"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "blue-1",
      "from": "#005DCA",
      "to": "#00367D",
      "onDark": {
        "from": "#6FADFF",
        "to": "#278AFF"
      }
    },
    "tile": {
      "bg": "#001F41",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "demand",
    "shortName": "Demand",
    "name": "Ever Demand",
    "line": "Commerce and marketplaces",
    "site": "https://everdemand.co",
    "siteEnv": {
      "stage": "https://website-stage.everdemand.co",
      "dev": "https://website-dev.everdemand.co"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "magenta-1",
      "from": "#D700F1",
      "to": "#A700BC"
    },
    "tile": {
      "bg": "#1F1F21",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "rec",
    "shortName": "Rec",
    "name": "Ever Rec",
    "line": "Screen capture and recording",
    "site": "https://rec.so",
    "siteEnv": {
      "stage": "https://website-stage.rec.so",
      "dev": "https://website-dev.rec.so"
    },
    "app": {
      "prod": "https://app.rec.so"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "rose-2",
      "from": "#FF007D",
      "to": "#AE0053"
    },
    "tile": {
      "bg": "#00232D",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "traduora",
    "shortName": "Traduora",
    "name": "Ever Traduora",
    "line": "Translation management for teams",
    "site": "https://traduora.co",
    "siteEnv": {
      "stage": "https://website-stage.traduora.co",
      "dev": "https://website-dev.traduora.co"
    },
    "app": {
      "stage": "https://app-stage.traduora.co",
      "dev": "https://app-dev.traduora.co"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "violet-2",
      "from": "#9F67FF",
      "to": "#8400F5"
    },
    "tile": {
      "bg": "#091E0B",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "one",
    "shortName": "One",
    "name": "Ever One",
    "line": "The open platform under Ever apps",
    "site": "https://one.ever.co",
    "siteEnv": {
      "stage": "https://one-stage.ever.co",
      "dev": "https://one-dev.ever.co"
    },
    "app": {
      "prod": "https://one-app.ever.co",
      "stage": "https://one-app-stage.ever.co",
      "dev": "https://one-app-dev.ever.co"
    },
    "status": "soon",
    "group": "main",
    "figure": {
      "slot": "rose-3",
      "from": "#C1005B",
      "to": "#730034",
      "onDark": {
        "from": "#FF8CAA",
        "to": "#FF4186"
      }
    },
    "tile": {
      "bg": "#1E210F",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "ops",
    "shortName": "Ops",
    "name": "Ever Ops",
    "line": "Run AI agents and teams",
    "site": "https://ops.ever.co",
    "siteEnv": {
      "stage": "https://ops-stage.ever.co",
      "dev": "https://ops-dev.ever.co"
    },
    "app": {
      "prod": "https://ops-app.ever.co",
      "stage": "https://ops-app-stage.ever.co",
      "dev": "https://ops-app-dev.ever.co"
    },
    "status": "soon",
    "group": "main",
    "figure": {
      "slot": "violet-4",
      "from": "#6A00C8",
      "to": "#460088",
      "onDark": {
        "from": "#C0A5FF",
        "to": "#A97CFF"
      }
    },
    "tile": {
      "bg": "#100223",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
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
  },
  {
    "id": "fire",
    "shortName": "Fire",
    "name": "Ever Fire",
    "line": "Local AI, tuned to your machine",
    "site": "https://fire.ever.co",
    "siteEnv": {
      "stage": "https://fire-stage.ever.co",
      "dev": "https://fire-dev.ever.co"
    },
    "status": "soon",
    "group": "main",
    "figure": {
      "slot": "rose-4",
      "from": "#63002B",
      "to": "#360014",
      "onDark": {
        "from": "#FFB1C3",
        "to": "#FF5F92"
      }
    },
    "tile": {
      "bg": "#00182B",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "pinler",
    "shortName": "Pinler",
    "name": "Ever Pinler",
    "line": "Search and AI visibility research",
    "site": "https://pinler.com",
    "app": {
      "prod": "https://app.pinler.com",
      "stage": "https://app-stage.pinler.com",
      "dev": "https://app-dev.pinler.com"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "magenta-2",
      "from": "#B300C2",
      "to": "#7B0086",
      "onDark": {
        "from": "#F26CFF",
        "to": "#E000F2"
      }
    },
    "tile": {
      "bg": "#011114",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "async",
    "shortName": "Async",
    "name": "Ever Async",
    "line": "Shared context for async work",
    "site": "https://async.ever.co",
    "siteEnv": {
      "stage": "https://async-stage.ever.co",
      "dev": "https://async-dev.ever.co"
    },
    "app": {
      "prod": "https://app-async.ever.co",
      "stage": "https://app-async-stage.ever.co",
      "dev": "https://app-async-dev.ever.co"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "pink-3",
      "from": "#B60083",
      "to": "#83005E",
      "onDark": {
        "from": "#FFA2D7",
        "to": "#FF1DBB"
      }
    },
    "tile": {
      "bg": "#1C1841",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "hust",
    "shortName": "Hust",
    "name": "Ever Hust",
    "line": "Job search, from first look to offer",
    "site": "https://hust.so",
    "siteEnv": {
      "stage": "https://stage.hust.so",
      "dev": "https://dev.hust.so"
    },
    "app": {
      "prod": "https://app.hust.so",
      "stage": "https://appstage.hust.so",
      "dev": "https://appdev.hust.so"
    },
    "status": "live",
    "group": "main",
    "figure": {
      "slot": "violet-6",
      "from": "#2A0055",
      "to": "#08001B",
      "onDark": {
        "from": "#EDE7FF",
        "to": "#D4C2FF"
      }
    },
    "tile": {
      "bg": "#160317",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "now",
    "shortName": "Now",
    "name": "Ever Now",
    "line": "The open market for time",
    "site": "https://now.ever.co",
    "siteEnv": {
      "stage": "https://now-stage.ever.co",
      "dev": "https://now-dev.ever.co"
    },
    "app": {
      "prod": "https://now.ever.co",
      "stage": "https://now-stage.ever.co",
      "dev": "https://now-dev.ever.co"
    },
    "status": "soon",
    "group": "more",
    "figure": {
      "slot": "pink-4",
      "from": "#8F005D",
      "to": "#4D0030",
      "onDark": {
        "from": "#FFC0DD",
        "to": "#FF7EC1"
      }
    },
    "tile": {
      "bg": "#15212A",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "tech",
    "shortName": "Tech",
    "name": "Ever Tech",
    "line": "Engineers and agents for hire",
    "site": "https://ever.tech",
    "siteEnv": {
      "stage": "https://website-stage.ever.tech",
      "dev": "https://website-dev.ever.tech"
    },
    "app": {
      "prod": "https://app.ever.tech",
      "stage": "https://app-stage.ever.tech",
      "dev": "https://app-dev.ever.tech"
    },
    "status": "live",
    "group": "more",
    "figure": {
      "slot": "pink-2",
      "from": "#EB00AE",
      "to": "#AA007D"
    },
    "tile": {
      "bg": "#001308",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "labs",
    "shortName": "Labs",
    "name": "Ever Labs",
    "line": "Where new Ever products are built",
    "site": "https://labs.ever.co",
    "siteEnv": {
      "stage": "https://labs-stage.ever.co",
      "dev": "https://labs-dev.ever.co"
    },
    "status": "live",
    "group": "more",
    "figure": {
      "slot": "rose-5",
      "from": "#300011",
      "to": "#070000",
      "onDark": {
        "from": "#FFCFD9",
        "to": "#FFA0B8"
      }
    },
    "tile": {
      "bg": "#210A30",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  },
  {
    "id": "open",
    "shortName": "Open",
    "name": "Ever Open",
    "line": "Ever's numbers, live and in the open",
    "site": "https://open.ever.co",
    "siteEnv": {
      "stage": "https://open-stage.ever.co",
      "dev": "https://open-dev.ever.co"
    },
    "status": "live",
    "group": "more",
    "figure": {
      "slot": "violet-5",
      "from": "#4F0094",
      "to": "#1F0041",
      "onDark": {
        "from": "#E0D4FF",
        "to": "#C8AFFF"
      }
    },
    "tile": {
      "bg": "#090A19",
      "border": "rgba(255,255,255,0.18)",
      "figure": "white"
    }
  }
]);
const EVER_APP_GROUPS = /* @__PURE__ */ (0, import_freeze.deepFreeze)([
  {
    "id": "main",
    "apps": [
      "si",
      "platform",
      "works",
      "teams",
      "gauzy",
      "demand",
      "rec",
      "traduora",
      "one",
      "ops",
      "pay",
      "fire",
      "pinler",
      "async",
      "hust"
    ]
  },
  {
    "id": "more",
    "apps": [
      "now",
      "tech",
      "labs",
      "open"
    ]
  }
]);
const EVER_APP_DRAFTS = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "si": [
    "line",
    "about"
  ],
  "platform": [
    "about"
  ],
  "works": [
    "about"
  ],
  "teams": [
    "about"
  ],
  "gauzy": [
    "about"
  ],
  "demand": [
    "about"
  ],
  "rec": [
    "about"
  ],
  "traduora": [
    "about"
  ],
  "one": [
    "status",
    "about"
  ],
  "ops": [
    "status",
    "about"
  ],
  "pay": [
    "status",
    "about"
  ],
  "fire": [
    "status",
    "about"
  ],
  "pinler": [
    "about"
  ],
  "async": [
    "line",
    "about"
  ],
  "hust": [
    "line",
    "about"
  ],
  "now": [
    "status",
    "about"
  ],
  "tech": [
    "about"
  ],
  "labs": [
    "line",
    "about"
  ],
  "open": [
    "line",
    "about"
  ]
});
