import { ogImage, ogSize, ogContentType } from "@/components/og/OgImage";
import { PHOTOGRAPHY } from "@/config/photography";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "One firm offer for your car, from a real person";

export default function Image() {
  return ogImage({
    title: "One firm offer for your car, from a real person",
    eyebrow: "UK car buying service",
    image: PHOTOGRAPHY.homeHero,
  });
}
