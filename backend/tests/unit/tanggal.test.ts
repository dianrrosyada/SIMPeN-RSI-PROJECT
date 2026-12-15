import { createSaleSchema, createSupplySchema } from '../../src/schemas/transactions';
import { cekRentangTanggal, todayJakarta, MAX_HARI_MUNDUR } from '../../src/schemas/common';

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
  it('positif: hari ini sampai 14 hari ke belakang boleh', () => {
    expect(createSaleSchema.safeParse(penjualan(geser(0))).success).toBe(true);
    expect(createSaleSchema.safeParse(penjualan(geser(-7))).success).toBe(true);
    expect(createSaleSchema.safeParse(penjualan(geser(-MAX_HARI_MUNDUR))).success).toBe(true);
    expect(createSupplySchema.safeParse({ ...penjualan(geser(-MAX_HARI_MUNDUR)), nama_supplier: 'CV A' }).success).toBe(
      true,
    );
  });

  it('negatif: lebih dari 14 hari ke belakang ditolak (penjualan dan supply)', () => {
    const r = createSaleSchema.safeParse(penjualan(geser(-MAX_HARI_MUNDUR - 1)));
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe('Tanggal tidak boleh lebih dari 14 hari ke belakang.');
    expect(createSaleSchema.safeParse(penjualan('2006-12-15')).success).toBe(false);
    expect(
      createSupplySchema.safeParse({ ...penjualan(geser(-MAX_HARI_MUNDUR - 1)), nama_supplier: 'CV A' }).success,
    ).toBe(false);
  });

  it('batas rentang mengikuti waktu Jakarta', () => {
    // 15 Des 2026 18:00 UTC = 16 Des 01:00 WIB -> paling lampau 2 Des
    const now = new Date('2026-12-15T18:00:00Z');
    expect(cekRentangTanggal('2026-12-02', now)).toBeNull();
    expect(cekRentangTanggal('2026-12-01', now)).not.toBeNull();
    expect(cekRentangTanggal('2026-12-16', now)).toBeNull();
    expect(cekRentangTanggal('2026-12-17', now)).not.toBeNull();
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
