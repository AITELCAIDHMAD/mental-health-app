import axios, { AxiosError, AxiosRequestHeaders, AxiosResponse } from "axios";
import axiosRetry from "axios-retry";

const api = axios.create({
  timeout: 15000,
});

// Retry config
axiosRetry(api, {
  retries: 3,

  retryDelay: (retryCount: number) => {
    // Exponential backoff
    return Math.pow(2, retryCount) * 1000;
  },

  retryCondition: (error: AxiosError) => {
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error as any).code === "ECONNABORTED" ||
      (error.response?.status !== undefined && error.response.status >= 500)
    );
  },
});

type FetchJsonOptions = {
  url: string;
  method?: string;
  headers?: AxiosRequestHeaders;
  params?: Record<string, any>;
  data?: any;
  accept?: string;
};

type FetchJsonSuccess<T = any> = {
  success: true;
  status: number;
  data: T;
};

type FetchJsonError = {
  success: false;
  status: number;
  error: {
    message: string;
    data: any;
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchJson<T = any>({
  url,
  method = "GET",
  headers = {} as AxiosRequestHeaders,
  params,
  data,
  accept = "application/json",
}: FetchJsonOptions): Promise<FetchJsonSuccess<T> | FetchJsonError> {
  try {
    const response: AxiosResponse<T> = await api({
      url,
      method,
      headers: {
        Accept: accept,
        "Content-Type": "application/json",
        ...headers,
      },
      params,
      data,
    });

    return {
      success: true,
      status: response.status,
      data: response.data,
    };
  } catch (err: unknown) {
    const error = err as AxiosError;
    const status = error.response?.status || 0;

    return {
      success: false,
      status,
      error: {
        message:
          (error.response?.data as any)?.message ||
          (error as any).message ||
          "Unknown error",

        data: error.response?.data || null,
      },
    };
  }
}
