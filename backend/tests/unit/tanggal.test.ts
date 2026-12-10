import { createSaleSchema, createSupplySchema } from '../../src/schemas/transactions';
import { todayJakarta } from '../../src/schemas/common';

const geser = (hari: number): string => {
  const [y, m, d] = todayJakarta().split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + hari)).toISOString().slice(0, 10);
};

const penjualan = (tanggal: string) => ({
  tanggal,
  nama_konsumen: 'SD 1',
  kedudukan_konsumen: 'KELOMPOK',
  items: [{ produk_id: '5113BBE5-C869-5987-B41C-C4C91F5FD89E', jumlah: 1 }],
});

describe('Batas tanggal transaksi & supply (WIB)', () => {
  it('positif: hari ini dan tanggal lama boleh', () => {
    expect(createSaleSchema.safeParse(penjualan(geser(0))).success).toBe(true);
    expect(createSaleSchema.safeParse(penjualan(geser(-7))).success).toBe(true);
  });

  it('negatif: besok ditolak dengan pesan yang jelas', () => {
    const r = createSaleSchema.safeParse(penjualan(geser(1)));
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe('Tanggal tidak boleh lebih dari hari ini.');
    const s = createSupplySchema.safeParse({ ...penjualan(geser(1)), nama_supplier: 'CV A' });
    expect(s.success).toBe(false);
  });

  it('positif: "hari ini" memakai waktu Jakarta', () => {
    // 9 Des 2026 18:00 UTC = 10 Des 2026 01:00 WIB
    expect(todayJakarta(new Date('2026-12-09T18:00:00Z'))).toBe('2026-12-10');
    expect(todayJakarta(new Date('2026-12-09T16:59:00Z'))).toBe('2026-12-09');
  });

  it('negatif: jumlah per baris lebih dari 100.000 ditolak validasi (422)', () => {
    const r = createSaleSchema.safeParse({
      ...penjualan(geser(0)),
      items: [{ ...penjualan('').items[0], jumlah: 2_000_000_000 }],
    });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe('Jumlah terlalu besar.');
  });
});
