import { withTransaction } from '../config/db';
import * as salesRepo from '../repositories/sales';
import { Errors } from '../utils/appError';
import { pageMeta, toDateOnly, toJakartaIso, toMoney } from '../utils/format';
import { AuthUser } from '../types';
import { CreateSaleInput, ListSalesQuery, UpdateSaleInput } from '../schemas/transactions';
import { resolveItems } from './items';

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
    offset: (q.page - 1) * q.per_page,
    limit: q.per_page,
  });
  return { data: rows.map(toSaleListItem), meta: pageMeta(q.page, q.per_page, total) };
};

/** FSD-2.7: catat transaksi. Harga satuan = harga berlaku (snapshot), total dihitung server. */
export const createSale = async (actor: AuthUser, input: CreateSaleInput) => {
  if (!(await salesRepo.isNumberAvailable(input.no_transaksi))) throw Errors.numberTaken('transaksi');

  const { items, total } = await resolveItems(input.items);

  const id = await withTransaction((newRequest) =>
    salesRepo.insert(
      newRequest,
      {
        no_transaksi: input.no_transaksi,
        tanggal: input.tanggal,
        nama_konsumen: input.nama_konsumen,
        kedudukan_konsumen: input.kedudukan_konsumen,
        total_harga: total,
        dicatat_oleh: actor.user_id,
      },
      items.map((i) => ({ produk_id: i.produk_id, jumlah: i.jumlah, harga_satuan: i.harga })),
    ),
  );
  return getSale(id);
};

/** FSD-2.9: koreksi transaksi. Total dihitung ulang; pencatat & waktu pencatatan asli tetap. */
export const updateSale = async (id: string, input: UpdateSaleInput) => {
  const found = await salesRepo.findById(id);
  if (!found) throw Errors.notFound();
  const { header } = found;

  const noBaru = input.no_transaksi ?? header.no_transaksi;
  if (noBaru !== header.no_transaksi && !(await salesRepo.isNumberAvailable(noBaru, id))) {
    throw Errors.numberTaken('transaksi');
  }

  let items: salesRepo.NewDetail[] | null = null;
  let total = toMoney(header.total_harga) as number;

  if (input.items) {
    const resolved = await resolveItems(
      input.items,
      found.items.map((d) => ({ detail_id: d.detail_id, produk_id: d.produk_id, harga: Number(d.harga_satuan) })),
    );
    items = resolved.items.map((i) => ({
      detail_id: i.detail_id,
      produk_id: i.produk_id,
      jumlah: i.jumlah,
      harga_satuan: i.harga,
    }));
    total = resolved.total;
  }

  await withTransaction((newRequest) =>
    salesRepo.update(
      newRequest,
      id,
      {
        no_transaksi: noBaru,
        tanggal: input.tanggal ?? (toDateOnly(header.tanggal) as string),
        nama_konsumen: input.nama_konsumen ?? header.nama_konsumen,
        kedudukan_konsumen: input.kedudukan_konsumen ?? header.kedudukan_konsumen,
        total_harga: total,
      },
      items,
    ),
  );
  return getSale(id);
};
