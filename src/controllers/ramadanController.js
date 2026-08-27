import * as ramadanService from "../services/ramadanService.js";
import { asyncHandler, sendOk } from "../utils/asyncHandler.js";

export const getProgress = asyncHandler(async (req, res) => {
  sendOk(res, await ramadanService.getProgress(req.user._id));
});

export const patchProgress = asyncHandler(async (req, res) => {
  sendOk(res, await ramadanService.updateProgress(req.user._id, req.body));
});
