import axios from "axios";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createHttpClient(baseURL, { timeout = 10000, headers = {} } = {}) {
  const client = axios.create({
    baseURL,
    timeout,
    headers: {
      Accept: "application/json",
      ...headers,
    },
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config = error.config || {};
      const status = error.response?.status;
      const retriable =
        !error.response ||
        status === 429 ||
        status >= 500 ||
        error.code === "ECONNABORTED" ||
        error.code === "ETIMEDOUT";

      config.__retryCount = config.__retryCount || 0;
      if (!retriable || config.__retryCount >= 2) {
        const wrapped = new Error(publicErrorMessage(error));
        wrapped.status = status || 502;
        wrapped.cause = error;
        throw wrapped;
      }

      config.__retryCount += 1;
      const retryAfter = Number(error.response?.headers?.["retry-after"]);
      const delay = Number.isFinite(retryAfter)
        ? retryAfter * 1000
        : 300 * 2 ** config.__retryCount;
      await sleep(delay);
      return client(config);
    }
  );

  return client;
}

function publicErrorMessage(error) {
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "An upstream Islamic data provider timed out. Please try again.";
  }
  if (!error.response) {
    return "Unable to reach an upstream Islamic data provider.";
  }
  if (error.response.status === 429) {
    return "An upstream provider is rate limiting requests. Please try again shortly.";
  }
  return "An upstream Islamic data provider is currently unavailable.";
}
