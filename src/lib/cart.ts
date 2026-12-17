export const WHATSAPP_NUMBER = "51960818311";

// Combo navideño: Tableta Extra Familiar 200 g + Mix de Grageas 100 g a precio especial.
const COMBO_REGULAR_PRICE = 33.50;
const COMBO_FINAL_PRICE = 30.50;
const COMBO_DISCOUNT = (COMBO_REGULAR_PRICE - COMBO_FINAL_PRICE) / COMBO_REGULAR_PRICE; 

export const CHRISTMAS_COMBO = {
  name: "Combo Navideño (Tableta Extra Familiar 200 g + Mix de Grageas 100 g)",
  regularPrice: COMBO_REGULAR_PRICE,
  price: COMBO_FINAL_PRICE, // 30
};
export const TRIO_NAVIDENO = {
  name: "Trío Chocolatero Navideño (1 Tableta Familiar 100 g + 2 Grageas de Nibs 50 g)",
  regularPrice: 24,
  price: 21.5,
}

export type CartLine = { name: string; price: number | null; qty: number; img?: string | undefined};

export function cartTotal(lines: CartLine[]): number {
  return Math.round(lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0) * 100) / 100;
}

export function whatsappOrderUrl(lines: CartLine[]): string {
  const items = lines.map((l) =>
    `• ${l.qty} x ${l.name} — ${l.price === null ? "precio a consultar" : `S/ ${(l.price * l.qty).toFixed(2)}`}`,
  );
  const msg = ["Hola Incaico's, quiero hacer este pedido:", ...items, `Total: S/ ${cartTotal(lines).toFixed(2)}`].join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
