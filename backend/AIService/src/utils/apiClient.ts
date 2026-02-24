import axios from "axios";
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import axiosRetry from "axios-retry";
import logger from "./logger.js";

const createApiClient = (baseURL: string, apiKey: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
    timeout: 30_000,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
  });

  // Retry on network errors or 429/5xx
  axiosRetry(client, {
    retries: 3,
    retryDelay: axiosRetry.exponentialDelay,
    retryCondition: (error) => {
      const status = error.response?.status;
      return (
        axiosRetry.isNetworkOrIdempotentRequestError(error) ||
        status === 429 ||
        (status !== undefined && status >= 500)
      );
    },
    onRetry: (retryCount, error) => {
      logger.warn(`Retrying AI API call — attempt ${retryCount}`, {
        url: error.config?.url,
        status: error.response?.status,
      });
    },
  });

  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    logger.debug(`→ ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  });

  client.interceptors.response.use(
    (response: AxiosResponse) => {
      logger.debug(`← ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      logger.error("API call failed", {
        url: error.config?.url,
        status: error.response?.status,
      });
      return Promise.reject(error);
    }
  );

  return client;
};

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not defined");

export const openAIClient = createApiClient(
  process.env.OPENAI_API_BASE_URL || "https://api.openai.com/v1",
  OPENAI_API_KEY
);

export default createApiClient;