import * as authService from "../services/authService.js";
import * as geoService from "../services/geoService.js";
import * as prayerService from "../services/prayerService.js";
import { asyncHandler, sendOk } from "../utils/asyncHandler.js";

export const getMe = asyncHandler(async (req, res) => {
  sendOk(res, { user: authService.publicUser(req.user) });
});

export const patchMe = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user, req.body);
  sendOk(res, { user });
});

export const patchLocation = asyncHandler(async (req, res) => {
  let location = { ...req.body };
  if (location.latitude != null && location.longitude != null && !location.city) {
    const resolved = await geoService.reverseGeocode(location.latitude, location.longitude);
    location = { ...resolved, ...location, source: location.source || "geo" };
  }
  if (!location.timezone) {
    try {
      const times = await prayerService.getDailyPrayerTimes({
        latitude: location.latitude,
        longitude: location.longitude,
      });
      location.timezone = times.timezone;
    } catch {
      location.timezone = location.timezone || "UTC";
    }
  }
  const user = await authService.updateLocation(req.user, location);
  sendOk(res, { user });
});

export const patchPrayerSettings = asyncHandler(async (req, res) => {
  const user = await authService.updatePrayerSettings(req.user, req.body);
  sendOk(res, { user });
});

export const exportData = asyncHandler(async (req, res) => {
  const data = await authService.exportUserData(req.user._id);
  sendOk(res, data);
});

export const destroy = asyncHandler(async (req, res) => {
  await authService.deleteAccount(req.user);
  sendOk(res, { deleted: true });
});
