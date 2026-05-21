import axios, {
  AxiosError,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';
import { getToken } from '../storage/mmkvStorage';
import { showToast } from '../components/toast';

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  retryCount?: number;
};

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 700;

const delay = (milliseconds: number) =>
  new Promise<void>(resolve => setTimeout(resolve, milliseconds));

const shouldRetry = (error: AxiosError) => {
  const status = error.response?.status;

  return !status || status >= 500 || error.code === 'ERR_NETWORK';
};

const axiosClient = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 20000,
});

axiosClient.interceptors.request.use(
  async config => {
    const token = getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  error => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableRequestConfig | undefined;

    if (config && shouldRetry(error)) {
      config.retryCount = config.retryCount ?? 0;

      if (config.retryCount < MAX_RETRIES) {
        config.retryCount += 1;
        await delay(RETRY_DELAY_MS * config.retryCount);
        return axiosClient(config as AxiosRequestConfig);
      }
    }

    const status = error.response?.status || 0;

    if (error.code === 'ERR_NETWORK') {
      showToast.error(error.message);
    }

    if (status === 401) {
      showToast.error('Unauthorized. Please log in again.');
    }

    if (status >= 500) {
      showToast.error('Something went wrong during the request.');
    }

    return Promise.reject(error);
  },
);

export default axiosClient;
