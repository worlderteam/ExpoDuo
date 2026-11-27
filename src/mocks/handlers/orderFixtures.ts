// Demo: dev-only sample data for the orders example. Plain JSON, like a real server would send.
export type OrderFixture = {
  id: string;
  number: string;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled';
  customerName: string;
  currency: string;
  createdAt: string;
  items: { productId: string; name: string; quantity: number; unitPriceCents: number }[];
};

export function createOrderFixtures(): OrderFixture[] {
  return [
    {
      id: 'ord_1042',
      number: '#1042',
      status: 'pending',
      customerName: 'Sari Wulandari',
      currency: 'USD',
      createdAt: '2026-10-20T09:12:00Z',
      items: [
        { productId: 'p_brew', name: 'Pour-over kettle', quantity: 1, unitPriceCents: 4800 },
        { productId: 'p_filter', name: 'Paper filters (100)', quantity: 2, unitPriceCents: 650 },
      ],
    },
    {
      id: 'ord_1041',
      number: '#1041',
      status: 'shipped',
      customerName: 'Daniel Okafor',
      currency: 'USD',
      createdAt: '2026-10-18T15:40:00Z',
      items: [{ productId: 'p_grinder', name: 'Burr grinder', quantity: 1, unitPriceCents: 12900 }],
    },
    {
      id: 'ord_1040',
      number: '#1040',
      status: 'delivered',
      customerName: 'Mei Lin',
      currency: 'USD',
      createdAt: '2026-10-15T11:05:00Z',
      items: [
        {
          productId: 'p_beans',
          name: 'Single-origin beans 250 g',
          quantity: 3,
          unitPriceCents: 1600,
        },
        { productId: 'p_scale', name: 'Brewing scale', quantity: 1, unitPriceCents: 3500 },
      ],
    },
    {
      id: 'ord_1039',
      number: '#1039',
      status: 'pending',
      customerName: 'Lucas Moreau',
      currency: 'USD',
      createdAt: '2026-10-14T08:30:00Z',
      items: [{ productId: 'p_mug', name: 'Stoneware mug', quantity: 4, unitPriceCents: 1800 }],
    },
    {
      id: 'ord_1038',
      number: '#1038',
      status: 'cancelled',
      customerName: 'Aisha Rahman',
      currency: 'USD',
      createdAt: '2026-10-11T19:22:00Z',
      items: [
        { productId: 'p_dripper', name: 'Ceramic dripper', quantity: 1, unitPriceCents: 2900 },
      ],
    },
    {
      id: 'ord_1037',
      number: '#1037',
      status: 'delivered',
      customerName: 'Tomás García',
      currency: 'USD',
      createdAt: '2026-10-08T13:48:00Z',
      items: [
        {
          productId: 'p_beans',
          name: 'Single-origin beans 250 g',
          quantity: 2,
          unitPriceCents: 1600,
        },
        { productId: 'p_filter', name: 'Paper filters (100)', quantity: 1, unitPriceCents: 650 },
      ],
    },
  ];
}
