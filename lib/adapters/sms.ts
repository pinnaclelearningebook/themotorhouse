import { absoluteUrl } from "@/config/site";
import { METHOD_LABEL } from "@/lib/admin/contact";
import type { ContactMethod } from "@/lib/validation";

/**
 * A text to the team when an enquiry is completed. Off until keys exist.
 *
 * Provider: The SMS Works (UK). Chosen 12 November 2026 on the
 * providers' own published pages (SOURCES.md): 3.1p + VAT per UK text,
 * undelivered UK texts not charged, credits that do not expire, and an
 * alphanumeric sender ID without registration. Twilio was the
 * alternative at $0.056 a segment — about three times the price for a
 * one-way alert that never needs a reply. Swapping is one function
 * below; nothing else knows which provider it is.
 *
 * **The text carries no personal data.** The privacy policy lists who
 * we share seller data with, and an SMS gateway is not on that list —
 * so the message names the contact method and links to the inbox, and
 * the operator reads the rest behind the admin sign-in. No name, no
 * number, no registration, no postcode, and no lead id.
 *
 * Wired behind four variables and off unless all are present:
 *   SMS_PROVIDER=thesmsworks
 *   SMS_API_KEY            the JSON Web Token from The SMS Works account
 *   SMS_SENDER             optional; defaults to MotorHouse
 *   OPERATOR_SMS_NUMBERS   comma-separated, UK format, no "+"
 */

const SMS_WORKS_SEND = "https://api.thesmsworks.co.uk/v1/message/send";
const DEFAULT_SENDER = "MotorHouse";

/** The SMS Works: 4–11 letters or digits, no spaces or symbols. */
export function isValidSender(sender: string): boolean {
  return /^[A-Za-z0-9]{4,11}$/.test(sender);
}

export function operatorNumbers(): string[] {
  return (process.env.OPERATOR_SMS_NUMBERS ?? "")
    .split(",")
    .map((n) => n.replace(/[\s()+-]/g, ""))
    .filter((n) => /^(?:07\d{9}|447\d{9})$/.test(n));
}

export function isSmsConfigured(): boolean {
  return (
    process.env.SMS_PROVIDER === "thesmsworks" &&
    Boolean(process.env.SMS_API_KEY) &&
    operatorNumbers().length > 0 &&
    isValidSender(process.env.SMS_SENDER || DEFAULT_SENDER)
  );
}

/** The whole message. Nothing about the seller beyond how to reach them. */
export function operatorSmsText(method: ContactMethod | null | undefined): string {
  const how = method ? `Prefers ${METHOD_LABEL[method].toLowerCase()}.` : "";
  return `New enquiry completed. ${how} Open the inbox: ${absoluteUrl("/admin/inbox")}`
    .replace(/\s+/g, " ")
    .trim();
}

async function sendViaSmsWorks(to: string, content: string): Promise<void> {
  const response = await fetch(SMS_WORKS_SEND, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // The SMS Works sends the token as-is, without a "Bearer" prefix.
      Authorization: process.env.SMS_API_KEY as string,
    },
    body: JSON.stringify({
      sender: process.env.SMS_SENDER || DEFAULT_SENDER,
      destination: to,
      content,
    }),
  });
  if (response.status !== 201) {
    throw new Error(`The SMS Works refused the message: ${response.status}`);
  }
}

/**
 * Text every operator number. Returns how many were accepted; throws
 * only if none were, so one bad number does not hide a working one.
 */
export async function sendOperatorSms(alert: {
  preferredContactMethod?: ContactMethod | null;
}): Promise<number> {
  if (!isSmsConfigured()) return 0;
  const content = operatorSmsText(alert.preferredContactMethod);
  const results = await Promise.allSettled(
    operatorNumbers().map((to) => sendViaSmsWorks(to, content)),
  );
  const sent = results.filter((r) => r.status === "fulfilled").length;
  if (sent === 0) {
    const first = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
    throw new Error(String(first.reason));
  }
  return sent;
}
