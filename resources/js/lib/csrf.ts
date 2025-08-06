import axios from 'axios';
import { router } from '@inertiajs/react';

interface CSRFError extends Error {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
}

/**
 * Get current CSRF token from meta tag
 */
export function getCSRFToken(): string | null {
  const metaTag = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement;
  return metaTag?.getAttribute('content') || null;
}

/**
 * Update CSRF token in axios defaults and meta tag
 */
export function updateCSRFToken(token: string): void {
  // Update axios default header
  axios.defaults.headers.common['X-CSRF-TOKEN'] = token;

  // Update meta tag
  const metaTag = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement;
  if (metaTag) {
    metaTag.setAttribute('content', token);
  }
}

/**
 * Refresh CSRF token from server by making a simple request to get new token
 */
export async function refreshCSRFToken(): Promise<string> {
  try {
    // Make a simple GET request to any route to trigger CSRF token refresh with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(window.location.pathname, {
      method: 'HEAD',
      credentials: 'same-origin',
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Failed to refresh CSRF token');
    }

    // After the request, reload page data to get the new token from the meta tag
    await router.reload({ only: [] });

    const newToken = getCSRFToken();
    if (newToken) {
      updateCSRFToken(newToken);
      return newToken;
    }

    throw new Error('Failed to get new CSRF token from meta tag');
  } catch (error) {
    console.error('Failed to refresh CSRF token:', error);

    // If it's an abort error (timeout), provide specific message
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('CSRF token refresh timeout');
    }

    throw error;
  }
}

/**
 * Check if error is CSRF token mismatch
 */
export function isCSRFError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;

  const csrfError = error as CSRFError;

  // Check for 419 status (CSRF token mismatch)
  if (csrfError.response?.status === 419) return true;

  // Check for common CSRF error messages
  const message = csrfError.response?.data?.message?.toLowerCase() || csrfError.message?.toLowerCase() || '';
  return message.includes('csrf') ||
         message.includes('token mismatch') ||
         message.includes('session expired') ||
         message.includes('page expired') ||
         message.includes('419');
}

/**
 * Handle axios request with automatic CSRF token refresh
 */
export async function makeRequestWithCSRFRetry<T>(
  requestFn: () => Promise<T>,
  maxRetries: number = 1
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;

      // If it's a CSRF error and we haven't exhausted retries
      if (isCSRFError(error) && attempt < maxRetries) {
        console.warn(`CSRF token mismatch detected, refreshing token (attempt ${attempt + 1}/${maxRetries + 1})`);

        try {
          await refreshCSRFToken();
          console.log('CSRF token refreshed successfully, retrying request...');
          // Small delay before retry to ensure token is properly updated
          await new Promise(resolve => setTimeout(resolve, 100));
          continue;
        } catch (refreshError) {
          console.error('Failed to refresh CSRF token:', refreshError);
          // If refresh fails, perform full page reload as fallback
          console.log('Performing full page reload as fallback...');
          window.location.reload();
          return new Promise(() => {}); // Never resolves since page is reloading
        }
      }

      throw error;
    }
  }

  throw lastError;
}

/**
 * Setup axios interceptor for automatic CSRF handling
 */
export function setupCSRFInterceptor(): void {
  // Request interceptor to ensure CSRF token is always set
  axios.interceptors.request.use(
    (config) => {
      if (!config.headers['X-CSRF-TOKEN']) {
        const token = getCSRFToken();
        if (token) {
          config.headers['X-CSRF-TOKEN'] = token;
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor to handle CSRF errors automatically
  axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      // Check if it's a CSRF error and we haven't already retried
      if (isCSRFError(error) && !originalRequest._csrfRetried) {
        originalRequest._csrfRetried = true;

        try {
          console.warn('CSRF token mismatch detected in axios interceptor, refreshing token...');
          await refreshCSRFToken();
          console.log('CSRF token refreshed, retrying request...');

          // Update the original request with new token
          const newToken = getCSRFToken();
          if (newToken) {
            originalRequest.headers['X-CSRF-TOKEN'] = newToken;
          }

          // Small delay before retry
          await new Promise(resolve => setTimeout(resolve, 100));

          // Retry the original request
          return axios(originalRequest);
        } catch (refreshError) {
          console.error('Failed to refresh CSRF token in interceptor:', refreshError);
          // Fallback to page reload
          console.log('Performing full page reload as fallback...');
          window.location.reload();
          return new Promise(() => {}); // Never resolves since page is reloading
        }
      }

      return Promise.reject(error);
    }
  );
}

/**
 * Initialize CSRF token management
 */
export function initializeCSRF(): void {
  // Set initial CSRF token from meta tag
  const initialToken = getCSRFToken();
  if (initialToken) {
    updateCSRFToken(initialToken);
  }

  // Setup automatic interceptor
  setupCSRFInterceptor();

  console.log('CSRF token management initialized');
}
