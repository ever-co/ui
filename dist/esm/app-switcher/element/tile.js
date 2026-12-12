import { tileSvg } from "../../mark/index.js";
import { tileOfApp } from "../../tokens/index.js";
import { attribute, defineOnce, number, property } from "./base.js";
const EVER_APP_TILE_TAG = "ever-app-tile";
const TILE = [
  attribute("app"),
  property("tile"),
  attribute("size", number),
  attribute("weight", number),
  attribute("label")
];
function mountTileElement(host, read) {
  let drawn = "";
  const draw = () => {
    const { app, tile, size, weight, label } = read();
    const asked = JSON.stringify(read());
    if (asked === drawn) {
      return;
    }
    drawn = asked;
    host.innerHTML = tileSvg({
      tile: tile && typeof tile === "object" ? tile : tileOfApp(typeof app === "string" ? app : void 0),
      ...typeof size === "number" ? { size } : {},
      ...typeof weight === "number" ? { weight } : {},
      ...label ? { title: String(label) } : {}
    });
  };
  draw();
  return {
    update: draw,
    destroy() {
      host.innerHTML = "";
      drawn = "";
    }
  };
}
function defineEverAppTile() {
  return defineOnce(EVER_APP_TILE_TAG, TILE, mountTileElement);
}
export {
  EVER_APP_TILE_TAG,
  defineEverAppTile
};
