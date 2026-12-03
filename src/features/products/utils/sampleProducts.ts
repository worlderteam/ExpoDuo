export type Product = { id: string; name: string; price: string };

export const PRODUCTS: Product[] = Array.from({ length: 30 }, (_, index) => ({
  id: String(index + 1),
  name: `Product ${index + 1}`,
  price: `Rp ${(index + 1) * 25}.000`,
}));
