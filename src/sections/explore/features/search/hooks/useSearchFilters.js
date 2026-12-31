import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from 'use-debounce';
import { format, isBefore, isValid, parseISO, startOfDay } from 'date-fns';

function parseDateSafe(dateStr) {
  if (!dateStr) return null;
  const parsed = parseISO(dateStr);
  return isValid(parsed) ? parsed : null;
}

function validateDateInput(dateStr) {
  if (!dateStr) return '';
  const parsed = parseDateSafe(dateStr);
  if (!parsed) {
    return 'صيغة التاريخ غير صحيحة';
  }
  const todayStart = startOfDay(new Date());
  if (isBefore(startOfDay(parsed), todayStart)) {
    return 'لا يمكن اختيار تاريخ في الماضي';
  }
  return '';
}

function validatePriceRange(minStr, maxStr) {
  const hasMin = minStr !== '' && minStr !== null && minStr !== undefined;
  const hasMax = maxStr !== '' && maxStr !== null && maxStr !== undefined;

  const minNum = hasMin ? Number(minStr) : null;
  const maxNum = hasMax ? Number(maxStr) : null;

  if (hasMin && (!Number.isFinite(minNum) || minNum < 0)) {
    return 'الحد الأدنى للسعر يجب أن يكون رقماً موجباً';
  }

  if (hasMax && (!Number.isFinite(maxNum) || maxNum < 0)) {
    return 'الحد الأقصى للسعر يجب أن يكون رقماً موجباً';
  }

  if (hasMin && hasMax && minNum > maxNum) {
    return 'الحد الأدنى للسعر يجب أن يكون أقل من أو يساوي الحد الأقصى';
  }

  return '';
}

export function useSearchFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const governorate = searchParams.get('governorate') || '';
  const district = searchParams.get('district') || '';
  const urlMinPrice = searchParams.get('minPrice') || '';
  const urlMaxPrice = searchParams.get('maxPrice') || '';
  const turfType = searchParams.get('turfType') || '';
  const pitchSize = searchParams.get('pitchSize') || '';
  const urlDate = searchParams.get('date') || '';
  const sort = searchParams.get('sort') || '';
  const view = searchParams.get('view') === 'map' ? 'map' : 'list';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [minPriceInput, setMinPriceInput] = useState(urlMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(urlMaxPrice);
  const [dateInput, setDateInput] = useState(urlDate);

  const [debouncedQuery] = useDebounce(searchInput, 400);

  const lastCommittedQueryRef = useRef(urlQuery);
  const lastCommittedMinRef = useRef(urlMinPrice);
  const lastCommittedMaxRef = useRef(urlMaxPrice);
  const lastCommittedDateRef = useRef(urlDate);

  const todayStr = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
  const priceError = useMemo(
    () => validatePriceRange(minPriceInput, maxPriceInput),
    [minPriceInput, maxPriceInput]
  );
  const dateError = useMemo(() => validateDateInput(dateInput), [dateInput]);

  const updateParams = useCallback(
    (updates, { resetPage = true, replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          Object.entries(updates).forEach(([key, value]) => {
            const shouldDelete =
              value === undefined ||
              value === null ||
              value === '' ||
              (key === 'view' && value === 'list') ||
              (key === 'page' && Number(value) <= 1);

            if (shouldDelete) {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          });

          if (resetPage && !Object.prototype.hasOwnProperty.call(updates, 'page')) {
            next.delete('page');
          }

          return next;
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  useEffect(() => {
    if (urlQuery !== lastCommittedQueryRef.current) {
      lastCommittedQueryRef.current = urlQuery;
      setSearchInput(urlQuery);
    }
  }, [urlQuery]);

  useEffect(() => {
    if (urlMinPrice !== lastCommittedMinRef.current) {
      lastCommittedMinRef.current = urlMinPrice;
      setMinPriceInput(urlMinPrice);
    }
  }, [urlMinPrice]);

  useEffect(() => {
    if (urlMaxPrice !== lastCommittedMaxRef.current) {
      lastCommittedMaxRef.current = urlMaxPrice;
      setMaxPriceInput(urlMaxPrice);
    }
  }, [urlMaxPrice]);

  useEffect(() => {
    if (urlDate !== lastCommittedDateRef.current) {
      lastCommittedDateRef.current = urlDate;
      setDateInput(urlDate);
    }
  }, [urlDate]);

  useEffect(() => {
    if (debouncedQuery !== searchInput) {
      return;
    }
    if (debouncedQuery === urlQuery) {
      return;
    }
    lastCommittedQueryRef.current = debouncedQuery;
    updateParams({ q: debouncedQuery }, { resetPage: true, replace: true });
  }, [debouncedQuery, searchInput, urlQuery, updateParams]);

  const commitSearch = useCallback(
    (rawValue) => {
      const nextValue = rawValue !== undefined ? String(rawValue) : searchInput;
      setSearchInput(nextValue);
      lastCommittedQueryRef.current = nextValue;
      updateParams({ q: nextValue }, { resetPage: true, replace: false });
    },
    [searchInput, updateParams]
  );

  const setGovernorate = useCallback(
    (value) => updateParams({ governorate: value, district: '' }),
    [updateParams]
  );

  const setDistrict = useCallback(
    (value) => updateParams({ district: value }),
    [updateParams]
  );

  const setTurfType = useCallback(
    (value) => updateParams({ turfType: value }),
    [updateParams]
  );

  const setPitchSize = useCallback(
    (value) => updateParams({ pitchSize: value }),
    [updateParams]
  );

  const setSort = useCallback(
    (value) => updateParams({ sort: value }),
    [updateParams]
  );

  const setView = useCallback(
    (nextView) => updateParams({ view: nextView }, { resetPage: false }),
    [updateParams]
  );

  const setPage = useCallback(
    (nextPage) => updateParams({ page: nextPage }, { resetPage: false }),
    [updateParams]
  );

  const setMinPrice = useCallback(
    (nextMin) => {
      setMinPriceInput(nextMin);
      const err = validatePriceRange(nextMin, maxPriceInput);
      if (!err) {
        lastCommittedMinRef.current = nextMin;
        lastCommittedMaxRef.current = maxPriceInput;
        updateParams({ minPrice: nextMin, maxPrice: maxPriceInput });
      }
    },
    [maxPriceInput, updateParams]
  );

  const setMaxPrice = useCallback(
    (nextMax) => {
      setMaxPriceInput(nextMax);
      const err = validatePriceRange(minPriceInput, nextMax);
      if (!err) {
        lastCommittedMinRef.current = minPriceInput;
        lastCommittedMaxRef.current = nextMax;
        updateParams({ minPrice: minPriceInput, maxPrice: nextMax });
      }
    },
    [minPriceInput, updateParams]
  );

  const setDate = useCallback(
    (nextDate) => {
      setDateInput(nextDate);
      const err = validateDateInput(nextDate);
      if (!err) {
        lastCommittedDateRef.current = nextDate;
        updateParams({ date: nextDate });
      }
    },
    [updateParams]
  );

  const resetFilters = useCallback(() => {
    lastCommittedQueryRef.current = '';
    lastCommittedMinRef.current = '';
    lastCommittedMaxRef.current = '';
    lastCommittedDateRef.current = '';
    setSearchInput('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setDateInput('');
    setSearchParams({});
  }, [setSearchParams]);

  const apiFilters = useMemo(() => {
    const validMin =
      !priceError && minPriceInput !== '' ? Number(minPriceInput) : undefined;
    const validMax =
      !priceError && maxPriceInput !== '' ? Number(maxPriceInput) : undefined;
    const validDate = !dateError && dateInput ? dateInput : undefined;

    return {
      q: urlQuery,
      governorate,
      district,
      minPrice: validMin,
      maxPrice: validMax,
      turfType,
      pitchSize,
      date: validDate,
      sort,
      page,
    };
  }, [
    urlQuery,
    governorate,
    district,
    priceError,
    minPriceInput,
    maxPriceInput,
    turfType,
    pitchSize,
    dateError,
    dateInput,
    sort,
    page,
  ]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (governorate) count += 1;
    if (district) count += 1;
    if (minPriceInput || maxPriceInput) count += 1;
    if (turfType) count += 1;
    if (pitchSize) count += 1;
    if (dateInput) count += 1;
    return count;
  }, [governorate, district, minPriceInput, maxPriceInput, turfType, pitchSize, dateInput]);

  const hasActiveFilters = Boolean(
    searchInput ||
      governorate ||
      district ||
      minPriceInput ||
      maxPriceInput ||
      turfType ||
      pitchSize ||
      dateInput ||
      sort
  );

  return {
    filters: {
      searchInput,
      q: urlQuery,
      governorate,
      district,
      minPrice: minPriceInput,
      maxPrice: maxPriceInput,
      turfType,
      pitchSize,
      date: dateInput,
      sort,
      view,
      page,
    },
    apiFilters,
    todayStr,
    priceError,
    dateError,
    activeFiltersCount,
    hasActiveFilters,
    setSearchInput,
    commitSearch,
    setGovernorate,
    setDistrict,
    setMinPrice,
    setMaxPrice,
    setTurfType,
    setPitchSize,
    setDate,
    setSort,
    setView,
    setPage,
    resetFilters,
  };
}
