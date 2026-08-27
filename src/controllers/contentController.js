import * as hadithService from "../services/hadithService.js";
import * as duaService from "../services/duaService.js";
import * as namesService from "../services/namesService.js";
import * as dailyContentService from "../services/dailyContentService.js";
import { asyncHandler, sendOk, AppError } from "../utils/asyncHandler.js";

export const hadithCollections = asyncHandler(async (_req, res) => {
  sendOk(res, hadithService.listCollections());
});

export const hadithList = asyncHandler(async (req, res) => {
  sendOk(
    res,
    await hadithService.listHadiths(req.params.id, {
      page: Number(req.query.page || 1),
      limit: Math.min(Number(req.query.limit || 20), 50),
    })
  );
});

export const hadithOne = asyncHandler(async (req, res) => {
  sendOk(res, await hadithService.getHadith(req.params.id, req.params.number));
});

export const hadithSearch = asyncHandler(async (req, res) => {
  sendOk(res, await hadithService.searchHadiths(req.query.q, req.query.collection));
});

export const duaCategories = asyncHandler(async (_req, res) => {
  sendOk(res, duaService.listDuaCategories());
});

export const duaList = asyncHandler(async (req, res) => {
  sendOk(res, duaService.listDuas({ category: req.query.category, q: req.query.q }));
});

export const duaOne = asyncHandler(async (req, res) => {
  const dua = duaService.getDua(req.params.id);
  if (!dua) throw new AppError("Dua not found.", 404, "DUA_NOT_FOUND");
  sendOk(res, dua);
});

export const names = asyncHandler(async (req, res) => {
  sendOk(res, namesService.listNames({ q: req.query.q }));
});

export const nameOne = asyncHandler(async (req, res) => {
  const name = namesService.getName(req.params.number);
  if (!name) throw new AppError("Name not found.", 404, "NAME_NOT_FOUND");
  sendOk(res, name);
});

export const daily = asyncHandler(async (_req, res) => {
  sendOk(res, await dailyContentService.getDailyContent());
});
