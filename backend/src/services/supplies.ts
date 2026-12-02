import { withTransaction } from '../config/db';
import * as suppliesRepo from '../repositories/supplies';
import { Errors } from '../utils/appError';
import { pageMeta, toDateOnly, toJakartaIso, toMoney } from '../utils/format';
import { AuthUser } from '../types';
import { CreateSupplyInput, ListSuppliesQuery, UpdateSupplyInput } from '../schemas/transactions';
import { resolveItems } from './items';

const toSupply = (h: suppliesRepo.SupplyRow, items: suppliesRepo.DetailSupplyRow[]) => ({
  supply_id: h.supply_id,
  no_supply: h.no_supply,
  tanggal: toDateOnly(h.tanggal),
  nama_supplier: h.nama_supplier,
  items: items.map((d) => ({
    detail_id: d.detail_id,
    produk_id: d.produk_id,
    nama_produk: d.nama_produk,
    satuan: d.satuan,
    jumlah: d.jumlah,
    harga_beli_satuan: toMoney(d.harga_beli_satuan) as number,
    subtotal: toMoney(d.subtotal) as number,
  })),
  total_harga: toMoney(h.total_harga) as number,
  waktu_pencatatan: toJakartaIso(h.waktu_pencatatan),
  dicatat_oleh: h.dicatat_oleh,
  pencatat: h.pencatat,
});

export const toSupplyListItem = (r: suppliesRepo.RiwayatSupplyRow) => ({
  supply_id: r.supply_id,
  no_supply: r.no_supply,
  tanggal: toDateOnly(r.tanggal),
  nama_supplier: r.nama_supplier,
  total_harga: toMoney(r.total_harga) as number,
  daftar_produk: r.daftar_produk ?? '',
  waktu_pencatatan: toJakartaIso(r.waktu_pencatatan),
  pencatat: r.pencatat,
});

export const getSupply = async (id: string) => {
  const found = await suppliesRepo.findById(id);
  if (!found) throw Errors.notFound();
  return toSupply(found.header, found.items);
};

export const listSupplies = async (q: ListSuppliesQuery) => {
  const { rows, total } = await suppliesRepo.list({
    q: q.q,
    noSupply: q.no_supply,
    namaSupplier: q.nama_supplier,
    produk: q.produk,
    tanggalAwal: q.tanggal_awal,
    tanggalAkhir: q.tanggal_akhir,
    offset: (q.page - 1) * q.per_page,
    limit: q.per_page,
  });
  return { data: rows.map(toSupplyListItem), meta: pageMeta(q.page, q.per_page, total) };
};

/** FSD-2.10: catat supply. Harga beli dari input, total dihitung server. */
export const createSupply = async (actor: AuthUser, input: CreateSupplyInput) => {
  if (!(await suppliesRepo.isNumberAvailable(input.no_supply))) throw Errors.numberTaken('supply');

  const { items, total } = await resolveItems(
    input.items.map((i) => ({ produk_id: i.produk_id, jumlah: i.jumlah, harga: i.harga_beli_satuan })),
  );

  const id = await withTransaction((newRequest) =>
    suppliesRepo.insert(
      newRequest,
      {
        no_supply: input.no_supply,
        tanggal: input.tanggal,
        nama_supplier: input.nama_supplier,
        total_harga: total,
        dicatat_oleh: actor.user_id,
      },
      items.map((i) => ({ produk_id: i.produk_id, jumlah: i.jumlah, harga_beli_satuan: i.harga })),
    ),
  );
  return getSupply(id);
};

/** FSD-2.11: koreksi supply. Total dihitung ulang; pencatat & waktu pencatatan asli tetap. */
export const updateSupply = async (id: string, input: UpdateSupplyInput) => {
  const found = await suppliesRepo.findById(id);
  if (!found) throw Errors.notFound();
  const { header } = found;

  const noBaru = input.no_supply ?? header.no_supply;
  if (noBaru !== header.no_supply && !(await suppliesRepo.isNumberAvailable(noBaru, id))) {
    throw Errors.numberTaken('supply');
  }

  let items: suppliesRepo.NewDetail[] | null = null;
  let total = toMoney(header.total_harga) as number;

  if (input.items) {
    const resolved = await resolveItems(
      input.items.map((i) => ({
        detail_id: i.detail_id,
        produk_id: i.produk_id,
        jumlah: i.jumlah,
        harga: i.harga_beli_satuan,
      })),
      found.items.map((d) => ({
        detail_id: d.detail_id,
        produk_id: d.produk_id,
        harga: Number(d.harga_beli_satuan),
      })),
    );
    items = resolved.items.map((i) => ({
      detail_id: i.detail_id,
      produk_id: i.produk_id,
      jumlah: i.jumlah,
      harga_beli_satuan: i.harga,
    }));
    total = resolved.total;
  }

  await withTransaction((newRequest) =>
    suppliesRepo.update(
      newRequest,
      id,
      {
        no_supply: noBaru,
        tanggal: input.tanggal ?? (toDateOnly(header.tanggal) as string),
        nama_supplier: input.nama_supplier ?? header.nama_supplier,
        total_harga: total,
      },
      items,
    ),
  );
  return getSupply(id);
};
