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
  FIGURE_SLOTS: () => FIGURE_SLOTS,
  PLATFORM_FIGURE: () => PLATFORM_FIGURE
});
module.exports = __toCommonJS(palette_generated_exports);
const PLATFORM_FIGURE = {
  "slot": "platform",
  "from": "#FF1CF7",
  "to": "#00F0FF"
};
const FIGURE_SLOTS = {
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
  }
};
const APP_FIGURES = {
  "platform": {
    "slot": "platform",
    "from": "#FF1CF7",
    "to": "#00F0FF"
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
    "slot": "rose-1",
    "from": "#FF5E95",
    "to": "#E80074"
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
  "tech": {
    "slot": "pink-2",
    "from": "#EB00AE",
    "to": "#AA007D"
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
  "now": {
    "slot": "pink-4",
    "from": "#8F005D",
    "to": "#4D0030",
    "onDark": {
      "from": "#FFC0DD",
      "to": "#FF7EC1"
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
  "open": {
    "slot": "violet-5",
    "from": "#4F0094",
    "to": "#1F0041",
    "onDark": {
      "from": "#E0D4FF",
      "to": "#C8AFFF"
    }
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
  "jobs": {
    "slot": "pink-5",
    "from": "#3F002D",
    "to": "#14000C",
    "onDark": {
      "from": "#FFDEF0",
      "to": "#FF8FD5"
    }
  },
  "si": {
    "slot": "magenta-4",
    "from": "#640062",
    "to": "#240024",
    "onDark": {
      "from": "#FFC8FA",
      "to": "#FF75F9"
    }
  }
};
