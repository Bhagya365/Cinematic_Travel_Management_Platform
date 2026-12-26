import axios from 'axios';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined;
    if (data?.message) {
      return Array.isArray(data.message) ? data.message[0] : data.message;
    }
    return error.message || 'Request failed.';
  }
  if (error instanceof Error) return error.message;
  return 'Unexpected error occurred.';
}

export function resolveMediaUrl(path?: string | null): string {
  if (!path) return '/assets/images/about/about-1.jpg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/assets/')) {
    return path;
  }
  if (path.startsWith('/uploads/')) {
    return `${BACKEND_ORIGIN}${path}`;
  }
  return path;
}
