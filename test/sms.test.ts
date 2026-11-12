import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isSmsConfigured,
  isValidSender,
  operatorNumbers,
  operatorSmsText,
  sendOperatorSms,
} from "@/lib/adapters/sms";

/**
 * The operator text: off until keys exist, and never carrying a seller's
 * personal data — an SMS gateway is not on the privacy policy's list of
 * who we share it with.
 */

const KEYS = ["SMS_PROVIDER", "SMS_API_KEY", "SMS_SENDER", "OPERATOR_SMS_NUMBERS"];
const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const k of KEYS) {
    saved[k] = process.env[k];
    delete process.env[k];
  }
});
afterEach(() => {
  for (const k of KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  vi.unstubAllGlobals();
});

function configure() {
  process.env.SMS_PROVIDER = "thesmsworks";
  process.env.SMS_API_KEY = "test-jwt";
  process.env.OPERATOR_SMS_NUMBERS = "07700 900001, +447700900002";
}

describe("the operator SMS", () => {
  it("is off, and sends nothing, until every key is set", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(isSmsConfigured()).toBe(false);
    expect(await sendOperatorSms({ preferredContactMethod: "call" })).toBe(0);
    process.env.SMS_PROVIDER = "thesmsworks";
    process.env.SMS_API_KEY = "x";
    expect(isSmsConfigured()).toBe(false); // still no numbers
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts to The SMS Works with the token as-is", async () => {
    configure();
    const fetchSpy = vi.fn().mockResolvedValue(new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", fetchSpy);
    expect(await sendOperatorSms({ preferredContactMethod: "whatsapp" })).toBe(2);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://api.thesmsworks.co.uk/v1/message/send");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("test-jwt");
    const body = JSON.parse(init.body);
    expect(body.sender).toBe("MotorHouse");
    expect(body.destination).toBe("07700900001");
    expect(fetchSpy.mock.calls[1] && JSON.parse(fetchSpy.mock.calls[1][1].body).destination).toBe("447700900002");
  });

  it("carries the contact method and an inbox link, and nothing about the seller", () => {
    const text = operatorSmsText("whatsapp");
    expect(text).toMatch(/Prefers whatsapp\./i);
    expect(text).toMatch(/\/admin\/inbox$/);
    // No registration, no phone number, no email, no postcode, no lead id.
    expect(text).not.toMatch(/\b[A-Z]{2}\d{2}\s?[A-Z]{3}\b/);
    expect(text).not.toMatch(/\d{5,}/);
    expect(text).not.toMatch(/@/);
    expect(text).not.toMatch(/\/admin\/leads\//);
  });

  it("throws only when no number was accepted", async () => {
    configure();
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce(new Response("", { status: 402 }))
        .mockResolvedValueOnce(new Response("{}", { status: 201 })),
    );
    expect(await sendOperatorSms({ preferredContactMethod: "call" })).toBe(1);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 401 })));
    await expect(sendOperatorSms({ preferredContactMethod: "call" })).rejects.toThrow(/401/);
  });

  it("enforces the provider's sender and number rules", () => {
    expect(isValidSender("MotorHouse")).toBe(true);
    expect(isValidSender("TheMotorHouse")).toBe(false); // 13 characters
    expect(isValidSender("Motor House")).toBe(false); // space
    process.env.OPERATOR_SMS_NUMBERS = "07700900001, 12345, +44 7700 900002";
    expect(operatorNumbers()).toEqual(["07700900001", "447700900002"]);
  });
});
