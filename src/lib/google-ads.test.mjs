import assert from "node:assert/strict";
import test from "node:test";
import { adsPurchaseConversion, googleAdsPurchaseSendTo } from "./google-ads.ts";

test("a paid order sends the Ads conversion with the real amount and payment id", () => {
  assert.deepEqual(
    adsPurchaseConversion({
      adsId: "AW-18497771629",
      value: 155,
      currency: "INR",
      transactionId: "pay_live_1",
    }),
    {
      send_to: "AW-18497771629/qf7jCLO72M8dEO2wtvRE",
      value: 155,
      currency: "INR",
      transaction_id: "pay_live_1",
    },
  );
});

test("a free coupon publish is not an Ads purchase", () => {
  assert.equal(adsPurchaseConversion({ adsId: "AW-18497771629", value: 0, currency: "INR" }), null);
  assert.equal(adsPurchaseConversion({ adsId: "AW-18497771629", value: -25, currency: "INR" }), null);
  assert.equal(adsPurchaseConversion({ adsId: "AW-18497771629", value: Number.NaN, currency: "INR" }), null);
});

test("a paid recovery without a payment id still reports the charged amount", () => {
  assert.deepEqual(
    adsPurchaseConversion({ adsId: "AW-18497771629", value: 80, currency: "", transactionId: "  " }),
    {
      send_to: "AW-18497771629/qf7jCLO72M8dEO2wtvRE",
      value: 80,
      currency: "INR",
    },
  );
});

test("an empty Ads id does not build a conversion target", () => {
  assert.equal(googleAdsPurchaseSendTo(""), "");
  assert.equal(adsPurchaseConversion({ adsId: "", value: 199, currency: "INR" }), null);
});
