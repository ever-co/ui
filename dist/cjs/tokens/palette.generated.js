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
var palette_generated_exports = {};
__export(palette_generated_exports, {
  APP_FIGURES: () => APP_FIGURES,
  APP_TILES: () => APP_TILES,
  DEFAULT_TILE: () => DEFAULT_TILE,
  FIGURE_SLOTS: () => FIGURE_SLOTS,
  PLATFORM_FIGURE: () => PLATFORM_FIGURE,
  PLATFORM_TILE: () => PLATFORM_TILE,
  TILE_BORDER: () => TILE_BORDER,
  TILE_TINTS: () => TILE_TINTS
});
module.exports = __toCommonJS(palette_generated_exports);
var import_freeze = require("../freeze.js");
const PLATFORM_FIGURE = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "slot": "platform",
  "from": "#FF1CF7",
  "to": "#00F0FF"
});
const FIGURE_SLOTS = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "violet-1": {
    "family": "violet",
    "depth": 1,
    "from": "#AF86FF",
    "to": "#994FFF"
  },
  "violet-2": {
    "family": "violet",
    "depth": 2,
    "from": "#9F67FF",
    "to": "#8400F5"
  },
  "violet-3": {
    "family": "violet",
    "depth": 3,
    "from": "#9300FF",
    "to": "#6F00C4"
  },
  "violet-4": {
    "family": "violet",
    "depth": 4,
    "from": "#6A00C8",
    "to": "#460088",
    "onDark": {
      "from": "#C0A5FF",
      "to": "#A97CFF"
    }
  },
  "violet-5": {
    "family": "violet",
    "depth": 5,
    "from": "#4F0094",
    "to": "#1F0041",
    "onDark": {
      "from": "#E0D4FF",
      "to": "#C8AFFF"
    }
  },
  "violet-6": {
    "family": "violet",
    "depth": 6,
    "from": "#2A0055",
    "to": "#08001B",
    "onDark": {
      "from": "#EDE7FF",
      "to": "#D4C2FF"
    }
  },
  "magenta-1": {
    "family": "magenta",
    "depth": 1,
    "from": "#D700F1",
    "to": "#A700BC"
  },
  "magenta-2": {
    "family": "magenta",
    "depth": 2,
    "from": "#B300C2",
    "to": "#7B0086",
    "onDark": {
      "from": "#F26CFF",
      "to": "#E000F2"
    }
  },
  "magenta-3": {
    "family": "magenta",
    "depth": 3,
    "from": "#890094",
    "to": "#4D0054",
    "onDark": {
      "from": "#F89EFF",
      "to": "#EF2BFF"
    }
  },
  "magenta-4": {
    "family": "magenta",
    "depth": 4,
    "from": "#640062",
    "to": "#240024",
    "onDark": {
      "from": "#FFC8FA",
      "to": "#FF75F9"
    }
  },
  "magenta-5": {
    "family": "magenta",
    "depth": 5,
    "from": "#240030",
    "to": "#040009",
    "onDark": {
      "from": "#F7E3FF",
      "to": "#EAB0FF"
    }
  },
  "pink-1": {
    "family": "pink",
    "depth": 1,
    "from": "#FF4CC7",
    "to": "#D900A5"
  },
  "pink-2": {
    "family": "pink",
    "depth": 2,
    "from": "#EB00AE",
    "to": "#AA007D"
  },
  "pink-3": {
    "family": "pink",
    "depth": 3,
    "from": "#B60083",
    "to": "#83005E",
    "onDark": {
      "from": "#FFA2D7",
      "to": "#FF1DBB"
    }
  },
  "pink-4": {
    "family": "pink",
    "depth": 4,
    "from": "#8F005D",
    "to": "#4D0030",
    "onDark": {
      "from": "#FFC0DD",
      "to": "#FF7EC1"
    }
  },
  "pink-5": {
    "family": "pink",
    "depth": 5,
    "from": "#3F002D",
    "to": "#14000C",
    "onDark": {
      "from": "#FFDEF0",
      "to": "#FF8FD5"
    }
  },
  "rose-1": {
    "family": "rose",
    "depth": 1,
    "from": "#FF5E95",
    "to": "#E80074"
  },
  "rose-2": {
    "family": "rose",
    "depth": 2,
    "from": "#FF007D",
    "to": "#AE0053"
  },
  "rose-3": {
    "family": "rose",
    "depth": 3,
    "from": "#C1005B",
    "to": "#730034",
    "onDark": {
      "from": "#FF8CAA",
      "to": "#FF4186"
    }
  },
  "rose-4": {
    "family": "rose",
    "depth": 4,
    "from": "#63002B",
    "to": "#360014",
    "onDark": {
      "from": "#FFB1C3",
      "to": "#FF5F92"
    }
  },
  "rose-5": {
    "family": "rose",
    "depth": 5,
    "from": "#300011",
    "to": "#070000",
    "onDark": {
      "from": "#FFCFD9",
      "to": "#FFA0B8"
    }
  },
  "blue-1": {
    "family": "blue",
    "depth": 1,
    "from": "#005DCA",
    "to": "#00367D",
    "onDark": {
      "from": "#6FADFF",
      "to": "#278AFF"
    }
  }
});
const APP_FIGURES = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "platform": {
    "slot": "platform",
    "from": "#FF1CF7",
    "to": "#00F0FF"
  },
  "si": {
    "slot": "magenta-4",
    "from": "#640062",
    "to": "#240024",
    "onDark": {
      "from": "#FFC8FA",
      "to": "#FF75F9"
    }
  },
  "works": {
    "slot": "pink-1",
    "from": "#FF4CC7",
    "to": "#D900A5"
  },
  "teams": {
    "slot": "violet-1",
    "from": "#AF86FF",
    "to": "#994FFF"
  },
  "gauzy": {
    "slot": "blue-1",
    "from": "#005DCA",
    "to": "#00367D",
    "onDark": {
      "from": "#6FADFF",
      "to": "#278AFF"
    }
  },
  "demand": {
    "slot": "magenta-1",
    "from": "#D700F1",
    "to": "#A700BC"
  },
  "rec": {
    "slot": "rose-2",
    "from": "#FF007D",
    "to": "#AE0053"
  },
  "traduora": {
    "slot": "violet-2",
    "from": "#9F67FF",
    "to": "#8400F5"
  },
  "one": {
    "slot": "rose-3",
    "from": "#C1005B",
    "to": "#730034",
    "onDark": {
      "from": "#FF8CAA",
      "to": "#FF4186"
    }
  },
  "ops": {
    "slot": "violet-4",
    "from": "#6A00C8",
    "to": "#460088",
    "onDark": {
      "from": "#C0A5FF",
      "to": "#A97CFF"
    }
  },
  "pay": {
    "slot": "magenta-3",
    "from": "#890094",
    "to": "#4D0054",
    "onDark": {
      "from": "#F89EFF",
      "to": "#EF2BFF"
    }
  },
  "fire": {
    "slot": "rose-4",
    "from": "#63002B",
    "to": "#360014",
    "onDark": {
      "from": "#FFB1C3",
      "to": "#FF5F92"
    }
  },
  "pinler": {
    "slot": "magenta-2",
    "from": "#B300C2",
    "to": "#7B0086",
    "onDark": {
      "from": "#F26CFF",
      "to": "#E000F2"
    }
  },
  "async": {
    "slot": "pink-3",
    "from": "#B60083",
    "to": "#83005E",
    "onDark": {
      "from": "#FFA2D7",
      "to": "#FF1DBB"
    }
  },
  "hust": {
    "slot": "violet-6",
    "from": "#2A0055",
    "to": "#08001B",
    "onDark": {
      "from": "#EDE7FF",
      "to": "#D4C2FF"
    }
  },
  "now": {
    "slot": "pink-4",
    "from": "#8F005D",
    "to": "#4D0030",
    "onDark": {
      "from": "#FFC0DD",
      "to": "#FF7EC1"
    }
  },
  "tech": {
    "slot": "pink-2",
    "from": "#EB00AE",
    "to": "#AA007D"
  },
  "labs": {
    "slot": "rose-5",
    "from": "#300011",
    "to": "#070000",
    "onDark": {
      "from": "#FFCFD9",
      "to": "#FFA0B8"
    }
  },
  "open": {
    "slot": "violet-5",
    "from": "#4F0094",
    "to": "#1F0041",
    "onDark": {
      "from": "#E0D4FF",
      "to": "#C8AFFF"
    }
  }
});
const TILE_BORDER = "rgba(255,255,255,0.18)";
const TILE_TINTS = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "graphite": "#1F1F21",
  "moss": "#1E210F",
  "slate": "#15212A",
  "forest": "#091E0B",
  "pine": "#001308",
  "jade": "#00261E",
  "teal": "#001C1C",
  "lagoon": "#011114",
  "petrol": "#00232D",
  "ocean": "#00182B",
  "navy": "#001F41",
  "midnight": "#090A19",
  "cobalt": "#000B2F",
  "indigo": "#1C1841",
  "twilight": "#100223",
  "violet": "#210A30",
  "aubergine": "#160317",
  "plum": "#2A152B"
});
const PLATFORM_TILE = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "bg": "#000000",
  "border": "rgba(255,255,255,0.18)",
  "figure": "gradient"
});
const DEFAULT_TILE = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "bg": "#1F1F21",
  "border": "rgba(255,255,255,0.18)",
  "figure": "white"
});
const APP_TILES = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "platform": {
    "bg": "#000000",
    "border": "rgba(255,255,255,0.18)",
    "figure": "gradient"
  },
  "si": {
    "bg": "#000B2F",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "works": {
    "bg": "#2A152B",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "teams": {
    "bg": "#001C1C",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "gauzy": {
    "bg": "#001F41",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "demand": {
    "bg": "#1F1F21",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "rec": {
    "bg": "#00232D",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "traduora": {
    "bg": "#091E0B",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "one": {
    "bg": "#1E210F",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "ops": {
    "bg": "#100223",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "pay": {
    "bg": "#00261E",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "fire": {
    "bg": "#00182B",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "pinler": {
    "bg": "#011114",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "async": {
    "bg": "#1C1841",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "hust": {
    "bg": "#160317",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "now": {
    "bg": "#15212A",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "tech": {
    "bg": "#001308",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "labs": {
    "bg": "#210A30",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  },
  "open": {
    "bg": "#090A19",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
