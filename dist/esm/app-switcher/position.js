const PANEL_GAP = 8;
const PANEL_PADDING = 8;
const PANEL_MARGIN_X = 12;
const MIN_USEFUL_HEIGHT = 220;
function placePanel(trigger, viewport, panel) {
  const maxLeft = Math.max(PANEL_MARGIN_X, viewport.width - panel.width - PANEL_MARGIN_X);
  const left = Math.min(Math.max(PANEL_MARGIN_X, trigger.left), maxLeft);
  const below = viewport.height - trigger.bottom - PANEL_GAP - PANEL_PADDING;
  const above = trigger.top - PANEL_GAP - PANEL_PADDING;
  const side = below < MIN_USEFUL_HEIGHT && above > below ? "top" : "bottom";
  const maxHeight = Math.max(120, side === "bottom" ? below : above);
  const height = Math.min(panel.height, maxHeight);
  const top = side === "bottom" ? trigger.bottom + PANEL_GAP : trigger.top - PANEL_GAP - height;
  const centerX = trigger.left + trigger.width / 2;
  const centerY = trigger.top + trigger.height / 2;
  const anchored = trigger.bottom > 0 && trigger.top < viewport.height && trigger.right > 0 && trigger.left < viewport.width;
  return { left, top, maxHeight, originX: centerX - left, originY: centerY - top, side, anchored };
}
export {
  PANEL_GAP,
  PANEL_MARGIN_X,
  PANEL_PADDING,
  placePanel
};
