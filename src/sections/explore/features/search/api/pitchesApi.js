import axios from 'axios';
import { filterAndSortMockPitches } from '../data/mockPitches';
import { DEFAULT_PAGE_SIZE } from '../constants/searchOptions';
import { API } from '../../../../../lib/api.js';

const API_BASE_URL = API;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function sanitizeParams(params = {}) {
  return Object.entries(params).reduce((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      acc[key] = value;
    }
    return acc;
  }, {});
}

function normalizeResponse(data, params) {
  if (Array.isArray(data)) {
    const pageSize = Number(params?.pageSize) || DEFAULT_PAGE_SIZE;
    const total = data.length;
    return {
      items: data,
      total,
      page: Number(params?.page) || 1,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  return {
    items: data?.items ?? [],
    total: Number(data?.total ?? data?.items?.length ?? 0),
    page: Number(data?.page ?? params?.page ?? 1),
    pageSize: Number(data?.pageSize ?? params?.pageSize ?? DEFAULT_PAGE_SIZE),
    totalPages: Number(
      data?.totalPages ??
        Math.max(
          1,
          Math.ceil(
            Number(data?.total ?? data?.items?.length ?? 0) /
              Number(data?.pageSize ?? params?.pageSize ?? DEFAULT_PAGE_SIZE)
          )
        )
    ),
  };
}

// خيارات الفلاتر بتيجي من الداتا الحقيقية على السيرفر
export async function fetchPitchFilters({ signal } = {}) {
  const response = await apiClient.get('/pitches/filters', { signal });
  const data = response?.data || {};
  return {
    governorates: Array.isArray(data.governorates) ? data.governorates : [],
    districts: Array.isArray(data.districts) ? data.districts : [],
    districtsByGovernorate:
      data.districtsByGovernorate && typeof data.districtsByGovernorate === 'object'
        ? data.districtsByGovernorate
        : {},
    minPrice: data.minPrice ?? null,
    maxPrice: data.maxPrice ?? null,
  };
}

export async function fetchPitches(params = {}, { signal } = {}) {
  const useMockOnly =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_USE_MOCK === 'true';
  const disableMockFallback =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_DISABLE_MOCK === 'true';

  if (useMockOnly) {
    return filterAndSortMockPitches(params);
  }

  const cleanParams = sanitizeParams(params);

  try {
    const response = await apiClient.get('/pitches', {
      params: cleanParams,
      signal,
    });

    const data = response?.data;
    const isValidJsonPayload =
      data &&
      typeof data === 'object' &&
      (Array.isArray(data) || Array.isArray(data?.items));

    if (!isValidJsonPayload) {
      throw new Error('استجابة غير صالحة من الخادم');
    }

    return normalizeResponse(data, params);
  } catch (error) {
    if (axios.isCancel(error) || error?.name === 'CanceledError') {
      throw error;
    }

    // مفيش داتا وهمية في الإنتاج: لو الخادم فشل بنقول للمستخدم، مش بنعرض ملاعب مش حقيقية
    throw error;
  }
}
