import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_META_PIXEL_ID, metaPixelId, metaPurchaseEvent } from "./meta-pixel.ts";

test("a paid order sends the Meta purchase with the real amount and payment id", () => {
  assert.deepEqual(
    metaPurchaseEvent({
      value: 155,
      currency: "INR",
      transactionId: "pay_live_1",
    }),
    {
      value: 155,
      currency: "INR",
      eventId: "pay_live_1",
    },
  );
});

test("a free coupon publish is not a Meta purchase", () => {
  assert.equal(metaPurchaseEvent({ value: 0, currency: "INR" }), null);
  assert.equal(metaPurchaseEvent({ value: -25, currency: "INR" }), null);
  assert.equal(metaPurchaseEvent({ value: Number.NaN, currency: "INR" }), null);
});

test("a paid recovery without a payment id still reports the charged amount", () => {
  assert.deepEqual(
    metaPurchaseEvent({ value: 80, currency: "", transactionId: "  " }),
    {
      value: 80,
      currency: "INR",
    },
  );
});

test("an empty pixel id falls back to the InvitesReady pixel", () => {
  assert.equal(metaPixelId(""), DEFAULT_META_PIXEL_ID);
  assert.equal(metaPixelId("  "), DEFAULT_META_PIXEL_ID);
  assert.equal(metaPixelId("1134319392613426"), "1134319392613426");
});
