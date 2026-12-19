import test from "node:test";
import assert from "node:assert/strict";
import { portrait, safe, inspectLayout } from "../src/motion/douyin.ts";
test("portrait master, inclusive edges and independently protected margins", () => {
  assert.deepEqual(portrait, { width: 1080, height: 1920, fps: 30 });
  assert.deepEqual(safe, { x: 100, y: 200, width: 800, height: 1280 });
  assert.deepEqual(inspectLayout([{ name: "边界", box: safe }]), []);
  for (const shift of [{ x: 99 }, { x: 101 }, { y: 199 }, { y: 201 }]) {
    assert.deepEqual(
      inspectLayout([{ name: "扇尖", box: { ...safe, ...shift } }]),
      ["扇尖 超出安全区"],
    );
  }
});
test("line count, container overflow and opt-in collision groups", () => {
  const bubble = { x: 160, y: 420, width: 310, height: 100 };
  const word = { name: "文案", box: bubble, collision: "label" };
  assert.deepEqual(
    inspectLayout([
      word,
      { ...word, name: "标题", box: { ...bubble, y: 520 } },
      { ...word, collision: "graphic" },
    ]),
    [],
  );
  assert.deepEqual(
    inspectLayout([
      word,
      {
        ...word,
        name: "回复",
        lines: 3,
        maxLines: 2,
        container: bubble,
        box: { ...bubble, y: 515 },
      },
    ]),
    ["回复 溢出容器", "回复 换行过多", "文案 与 回复 重叠"],
  );
});
