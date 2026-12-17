import { describe, expect, it } from "vitest";
import { cartTotal, whatsappOrderUrl, CHRISTMAS_COMBO } from "@/lib/cart";

describe("carrito", () => {
  it("suma precio por cantidad e ignora productos sin precio", () => {
    expect(cartTotal([{ name: "Grageas de Maní", price: 5.5, qty: 2 }, { name: "Mix de Grageas", price: null, qty: 1 }])).toBe(11);
  });
  it("envía el pedido al WhatsApp +51 960818311", () => {
    const url = whatsappOrderUrl([{ name: "Tableta Familiar", price: 11, qty: 1 }]);
    expect(url.startsWith("https://wa.me/51960818311?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Total: S/ 11.00");
  });
  it("el combo de Navidad cuesta S/ 30", () => {
    expect(cartTotal([{ ...CHRISTMAS_COMBO, qty: 1 }])).toBe(30);
  });
});
