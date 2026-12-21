import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { fetchPitches } from '../api/pitchesApi';
import { DEFAULT_PAGE_SIZE } from '../constants/searchOptions';

export function usePitchesQuery(apiFilters, view = 'list') {
  const queryParams = {
    q: apiFilters?.q || undefined,
    governorate: apiFilters?.governorate || undefined,
    district: apiFilters?.district || undefined,
    minPrice: apiFilters?.minPrice,
    maxPrice: apiFilters?.maxPrice,
    turfType: apiFilters?.turfType || undefined,
    pitchSize: apiFilters?.pitchSize || undefined,
    date: apiFilters?.date || undefined,
    sort: apiFilters?.sort || undefined,
    page: view === 'map' ? 1 : apiFilters?.page || 1,
    pageSize: view === 'map' ? 100 : DEFAULT_PAGE_SIZE,
  };

  return useQuery({
    queryKey: ['pitches', queryParams],
    queryFn: ({ signal }) => fetchPitches(queryParams, { signal }),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}
