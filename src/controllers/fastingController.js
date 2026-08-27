import * as fastingService from "../services/fastingService.js";
import { asyncHandler, sendOk } from "../utils/asyncHandler.js";

export const list = asyncHandler(async (req, res) => {
  const items = await fastingService.listFasts(req.user._id, req.query);
  sendOk(res, { items, stats: fastingService.fastingStats(items) });
});

export const upsert = asyncHandler(async (req, res) => {
  const item = await fastingService.upsertFast(req.user._id, req.body);
  sendOk(res, item);
});

export const remove = asyncHandler(async (req, res) => {
  await fastingService.removeFast(req.user._id, req.query.date, req.query.type);
  sendOk(res, { deleted: true });
});
