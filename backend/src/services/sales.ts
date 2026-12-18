import { withTransaction } from '../config/db';
import * as salesRepo from '../repositories/sales';
import { Errors } from '../utils/appError';
import { pageMeta, toDateOnly, toJakartaIso, toMoney } from '../utils/format';
import { AuthUser } from '../types';
import { CreateSaleInput, ListSalesQuery, UpdateSaleInput } from '../schemas/transactions';
import { isiItem, resolveItems } from './items';
import { hapusNota, lokasiNota, notaTipe, simpanNota, type NotaFile } from './nota';
import { DomainError, Penjualan } from '../domain';
import { nextNumber } from '../repositories/nomor';
import { cekRentangTanggal, todayJakarta } from '../schemas/common';

const toSale = (h: salesRepo.TransaksiRow, items: salesRepo.DetailTransaksiRow[]) => ({
  transaksi_id: h.transaksi_id,
  no_transaksi: h.no_transaksi,
  tanggal: toDateOnly(h.tanggal),
  nama_konsumen: h.nama_konsumen,
  kedudukan_konsumen: h.kedudukan_konsumen,
  items: items.map((d) => ({
    detail_id: d.detail_id,
    produk_id: d.produk_id,
    nama_produk: d.nama_produk,
    satuan: d.satuan,
    jumlah: d.jumlah,
    harga_satuan: toMoney(d.harga_satuan) as number,
    subtotal: toMoney(d.subtotal) as number,
  })),
  total_harga: toMoney(h.total_harga) as number,
  waktu_pencatatan: toJakartaIso(h.waktu_pencatatan),
  dicatat_oleh: h.dicatat_oleh,
  pencatat: h.pencatat,
  nota_tipe: notaTipe(h.nota_path),
  // Nota lama (sebelum migrasi 06) tanpa status dihitung MENUNGGU.
  nota_status: h.nota_path ? (h.nota_status ?? 'MENUNGGU') : null,
  nota_alasan_tolak: h.nota_status === 'DITOLAK' ? h.nota_alasan_tolak : null,
});

export const toSaleListItem = (r: salesRepo.RiwayatTransaksiRow) => ({
  transaksi_id: r.transaksi_id,
  no_transaksi: r.no_transaksi,
  tanggal: toDateOnly(r.tanggal),
  nama_konsumen: r.nama_konsumen,
  kedudukan_konsumen: r.kedudukan_konsumen,
  total_harga: toMoney(r.total_harga) as number,
  daftar_produk: r.daftar_produk ?? '',
  waktu_pencatatan: toJakartaIso(r.waktu_pencatatan),
  pencatat: r.pencatat,
  nota_status: r.nota_path ? (r.nota_status ?? 'MENUNGGU') : null,
  nota_alasan_tolak: r.nota_status === 'DITOLAK' ? r.nota_alasan_tolak : null,
});

export const getSale = async (id: string) => {
  const found = await salesRepo.findById(id);
  if (!found) throw Errors.notFound();
  return toSale(found.header, found.items);
};

export const listSales = async (q: ListSalesQuery) => {
  const { rows, total } = await salesRepo.list({
    q: q.q,
    noTransaksi: q.no_transaksi,
    namaKonsumen: q.nama_konsumen,
    produk: q.produk,
    tanggalAwal: q.tanggal_awal,
    tanggalAkhir: q.tanggal_akhir,
    notaStatus: q.nota_status,
    offset: (q.page - 1) * q.per_page,
    limit: q.per_page,
  });
  return { data: rows.map(toSaleListItem), meta: pageMeta(q.page, q.per_page, total) };
};

/**
 * FSD-2.7: catat transaksi. Harga satuan = harga jual berlaku (sudah termasuk
 * operasional, untung, dan PPN). Nomor & total dibuat server.
 */
export const createSale = async (actor: AuthUser, input: CreateSaleInput) => {
  const { items, hargaModal } = await resolveItems(input.items, 'harga_jual');
  const penjualan = new Penjualan(input, hargaModal);
  isiItem(penjualan, items);
  const total = penjualan.hitungTotal();

  const id = await withTransaction(async (newRequest) => {
    // Nomor mengikuti tanggal PENCATATAN (hari ini, WIB), bukan tanggal transaksi yang
    // bisa dikoreksi. Jadi nomor tetap selamanya walau tanggal transaksi diubah.
    penjualan.tetapkanNomor(await nextNumber(newRequest, penjualan.jenis, todayJakarta()));
    return salesRepo.insert(
      newRequest,
      {
        no_transaksi: penjualan.nomor as string,
        tanggal: penjualan.tanggal,
        nama_konsumen: penjualan.namaKonsumen,
        kedudukan_konsumen: penjualan.kedudukan,
        total_harga: total,
        dicatat_oleh: actor.user_id,
      },
      penjualan.items.map((i) => ({ produk_id: i.produkId, jumlah: i.jumlah, harga_satuan: i.hargaSatuan })),
    );
  });
  return getSale(id);
};

/** FSD-2.9: koreksi transaksi. Nomor tidak berubah; total dihitung ulang; pencatat & waktu pencatatan asli tetap. */
export const updateSale = async (id: string, input: UpdateSaleInput) => {
  const found = await salesRepo.findById(id);
  if (!found) throw Errors.notFound();
  const { header } = found;

  // Tanggal lama boleh tetap; tanggal yang diubah harus dalam rentang hari ini s.d. 14 hari ke belakang.
  if (input.tanggal && input.tanggal !== toDateOnly(header.tanggal)) {
    const pesan = cekRentangTanggal(input.tanggal);
    if (pesan) throw new DomainError('tanggal', pesan, 'ERR-VAL-05');
  }

  const penjualan = new Penjualan({
    no_transaksi: header.no_transaksi,
    tanggal: input.tanggal ?? (toDateOnly(header.tanggal) as string),
    nama_konsumen: input.nama_konsumen ?? header.nama_konsumen,
    kedudukan_konsumen: input.kedudukan_konsumen ?? header.kedudukan_konsumen,
  });

  let items: salesRepo.NewDetail[] | null = null;
  let total = toMoney(header.total_harga) as number;

  if (input.items) {
    const resolved = await resolveItems(
      input.items,
      'harga_jual',
      found.items.map((d) => ({ detail_id: d.detail_id, produk_id: d.produk_id, harga: Number(d.harga_satuan) })),
    );
    const koreksi = new Penjualan(
      {
        tanggal: penjualan.tanggal,
        nama_konsumen: penjualan.namaKonsumen,
        kedudukan_konsumen: penjualan.kedudukan,
      },
      resolved.hargaModal,
    );
    isiItem(koreksi, resolved.items);
    items = koreksi.items.map((i) => ({
      detail_id: i.detailId,
      produk_id: i.produkId,
      jumlah: i.jumlah,
      harga_satuan: i.hargaSatuan,
    }));
    total = koreksi.hitungTotal();
  }

  await withTransaction((newRequest) =>
    salesRepo.update(
      newRequest,
      id,
      {
        no_transaksi: header.no_transaksi,
        tanggal: penjualan.tanggal,
        nama_konsumen: penjualan.namaKonsumen,
        kedudukan_konsumen: penjualan.kedudukan,
        total_harga: total,
      },
      items,
    ),
  );
  return getSale(id);
};

/** Unggah nota. Nota yang sudah ada tidak bisa diganti, kecuali yang DITOLAK (unggah ulang). */
export const uploadNota = async (id: string, file: NotaFile) => {
  const found = await salesRepo.findById(id);
  if (!found) throw Errors.notFound();
  const lama = found.header.nota_path;
  if (lama && found.header.nota_status !== 'DITOLAK') throw Errors.notaLocked();
  const relPath = await simpanNota('transaksi', id, file);
  if (!(await salesRepo.setNotaPath(id, relPath))) {
    await hapusNota(relPath); // kalah balapan dengan unggahan lain: buang file yang baru ditulis
    throw Errors.notaLocked();
  }
  if (lama) await hapusNota(lama); // file nota yang ditolak sudah tidak dipakai
  return getSale(id);
};

/** Path absolut file nota untuk diunduh. */
export const notaFile = async (id: string) => {
  const found = await salesRepo.findById(id);
  if (!found) throw Errors.notFound();
  return lokasiNota(found.header.nota_path, found.header.no_transaksi);
};
