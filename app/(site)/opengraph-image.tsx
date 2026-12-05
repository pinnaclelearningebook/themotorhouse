import { ogImage, ogSize, ogContentType } from "@/components/og/OgImage";
import { PHOTOGRAPHY } from "@/config/photography";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Sell your car for one firm offer, from a person";

export default function Image() {
  return ogImage({
    title: "Sell your car for one firm offer, from a person",
    eyebrow: "UK car buying service",
    image: PHOTOGRAPHY.homeHero,
  });
}
