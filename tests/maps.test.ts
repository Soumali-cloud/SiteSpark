import { describe, it, expect } from "vitest";
import { mapEmbedUrl, mapLink } from "@/lib/maps";
import { businessSchema } from "@/lib/schema";

const b = businessSchema.parse({ name: "Joe's & Co", type: "cafe", city: "Leeds", address: "1 High St", services: ["x"] });

describe("maps", () => {
  it("uses the official Embed API when a key is given", () => {
    const u = mapEmbedUrl(b, "KEY123");
    expect(u).toContain("/maps/embed/v1/place?key=KEY123");
    expect(u).toContain(encodeURIComponent("Joe's & Co, 1 High St, Leeds"));
  });
  it("pins exact coordinates in the Google-style keyless embed", () => {
    const u = mapEmbedUrl({ ...b, lat: 53.8, lng: -1.55 }, "");
    expect(u).toContain("google.com/maps?q=53.8%2C-1.55");
    expect(u).toContain("output=embed");
  });
  it("can use OpenStreetMap when explicitly chosen", () => {
    const u = mapEmbedUrl({ ...b, lat: 53.8, lng: -1.55 }, "", "osm");
    expect(u).toContain("openstreetmap.org/export/embed.html");
    expect(u).toContain("marker=53.800000%2C-1.550000");
  });
  it("prefers the official API when a key exists, even with coordinates", () => {
    expect(mapEmbedUrl({ ...b, lat: 1, lng: 1 }, "K")).toContain("maps/embed/v1/place");
  });
  it("falls back to the keyless embed without key or coordinates", () => {
    expect(mapEmbedUrl(b, "")).toContain("output=embed");
  });
  it("builds a safe, encoded Open-in-Maps link", () => {
    expect(mapLink(b)).toContain("https://www.google.com/maps/search/?api=1&query=");
    expect(mapLink(b)).not.toContain(" ");
  });
});
