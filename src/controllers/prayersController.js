import * as prayerService from "../services/prayerService.js";
import * as geoService from "../services/geoService.js";
import { asyncHandler, sendOk } from "../utils/asyncHandler.js";

function locationFrom(req) {
  const userLoc = req.user?.location || {};
  const latitude = Number(req.query.latitude ?? userLoc.latitude);
  const longitude = Number(req.query.longitude ?? userLoc.longitude);
  const settings = req.user?.prayerSettings || {};
  return {
    latitude,
    longitude,
    date: req.query.date,
    calculationMethod: Number(req.query.method ?? settings.calculationMethod ?? 1),
    madhab: req.query.madhab || settings.madhab || "hanafi",
    adjustments: settings.adjustments || {},
  };
}

export const today = asyncHandler(async (req, res) => {
  const params = locationFrom(req);
  if (!Number.isFinite(params.latitude) || !Number.isFinite(params.longitude)) {
    Object.assign(params, geoService.guestDefaultLocation());
  }
  const data = await prayerService.getDailyPrayerTimes(params);
  sendOk(res, data);
});

export const month = asyncHandler(async (req, res) => {
  const params = locationFrom(req);
  if (!Number.isFinite(params.latitude) || !Number.isFinite(params.longitude)) {
    Object.assign(params, geoService.guestDefaultLocation());
  }
  const now = new Date();
  const data = await prayerService.getMonthlyCalendar({
    ...params,
    month: Number(req.query.month || now.getUTCMonth() + 1),
    year: Number(req.query.year || now.getUTCFullYear()),
  });
  sendOk(res, data);
});

export const methods = asyncHandler(async (_req, res) => {
  sendOk(res, prayerService.getCalculationMethods());
});

export const searchCity = asyncHandler(async (req, res) => {
  const items = await geoService.searchPlaces(req.query.q);
  sendOk(res, items);
});

export const reverse = asyncHandler(async (req, res) => {
  const place = await geoService.reverseGeocode(Number(req.query.latitude), Number(req.query.longitude));
  sendOk(res, place);
});
