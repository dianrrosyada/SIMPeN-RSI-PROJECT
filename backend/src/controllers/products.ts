import { Request, Response } from 'express';
import * as productsService from '../services/products';
import {
  createProductSchema,
  listProductsQuerySchema,
  productStatusSchema,
  updateProductSchema,
} from '../schemas/products';
import { parse } from '../utils/validate';
import { created, success } from '../utils/response';
import { assertUuid, currentUser } from '../utils/format';
import { Errors } from '../utils/appError';

/** GET /products — semua peran. */
export const listProducts = async (req: Request, res: Response): Promise<void> => {
  const query = parse(listProductsQuerySchema, req.query);
  const { data, meta } = await productsService.listProducts(query);
  success(res, data, data.length === 0 ? 'Data tidak ditemukan.' : 'OK', 200, meta);
};

/** GET /products/categories — semua peran. */
export const listCategories = async (_req: Request, res: Response): Promise<void> => {
  success(res, await productsService.listCategories());
};

/** GET /products/{id} — semua peran. */
export const getProduct = async (req: Request, res: Response): Promise<void> => {
  success(res, await productsService.getProduct(assertUuid(String(req.params.id))));
};

/** POST /products — SUPERADMIN, ADMIN. */
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  const input = parse(createProductSchema, req.body);
  created(res, await productsService.createProduct(currentUser(res), input), 'Produk berhasil ditambahkan');
};

/** PATCH /products/{id} — SUPERADMIN, ADMIN. */
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  const id = assertUuid(String(req.params.id));
  const input = parse(updateProductSchema, req.body);
  success(res, await productsService.updateProduct(currentUser(res), id, input), 'Perubahan produk berhasil disimpan');
};

/** PATCH /products/{id}/status — SUPERADMIN, ADMIN. */
export const updateProductStatus = async (req: Request, res: Response): Promise<void> => {
  const id = assertUuid(String(req.params.id));
  const { status } = parse(productStatusSchema, req.body);
  success(res, await productsService.setProductStatus(id, status), 'Status produk diperbarui');
};

/** DELETE /products/{id} — selalu 405 ERR-BIZ-01 (produk hanya dinonaktifkan). */
export const deleteProduct = async (_req: Request, _res: Response): Promise<void> => {
  throw Errors.cannotDelete();
};
