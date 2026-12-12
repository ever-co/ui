import { bump, markHtml } from "../../mark/index.js";
import { attribute, defineOnce, flag, number, property } from "./base.js";
const EVER_MARK_TAG = "ever-mark";
const MARK = [
  attribute("app"),
  attribute("from"),
  attribute("to"),
  attribute("via"),
  property("onDark"),
  attribute("size", number),
  attribute("spin", flag),
  attribute("theme"),
  attribute("weight", number),
  attribute("label")
];
function mountMarkElement(host, read) {
  let drawn = "";
  const draw = () => {
    const { label, ...rest } = read();
    const html = markHtml({
      ...rest,
      ...label ? { title: String(label) } : {}
    });
    const asked = JSON.stringify(read());
    if (asked !== drawn) {
      host.innerHTML = html;
      drawn = asked;
    }
  };
  host.bump = () => bump(host.querySelector("svg"));
  draw();
  return {
    update: draw,
    destroy() {
      host.innerHTML = "";
      drawn = "";
    }
  };
}
function defineEverMark() {
  return defineOnce(EVER_MARK_TAG, MARK, mountMarkElement);
}
export {
  EVER_MARK_TAG,
  defineEverMark
};
