import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Store } from 'lucide-react';
import { StallCard } from '../components/StallCard.tsx';
import {
  Alert,
  Button,
  EmptyState,
  LoadingPanel,
  PageHeader,
  Spinner,
  inputClass,
} from '../components/ui.tsx';
import { stallsApi } from '../lib/api.ts';
import { getApiErrorMessage } from '../lib/http.ts';
import type { Stall } from '../types/api.ts';

export function HomePage() {
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      setStalls(await stallsApi.list());
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [load]);

  // Kategori diambil dari data warung supaya daftar chip selalu sesuai isi database.
  const categories = useMemo(
    () =>
      [...new Set(stalls.map((stall) => stall.category?.trim()).filter(Boolean) as string[])].sort(
        (a, b) => a.localeCompare(b, 'id'),
      ),
    [stalls],
  );

  const visibleStalls = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return stalls.filter((stall) => {
      const matchesName = keyword === '' || stall.name.toLowerCase().includes(keyword);
      const matchesCategory = category === '' || stall.category?.trim() === category;
      return matchesName && matchesCategory;
    });
  }, [category, search, stalls]);

  const hasLoadError = !isLoading && error !== null && stalls.length === 0;
  const hasFilter = search.trim() !== '' || category !== '';

  function resetFilters(): void {
    setSearch('');
    setCategory('');
  }

  return (
    <div>
      <PageHeader
        title="Cari warung favoritmu"
        description="Baca ulasan jujur dari sesama pelanggan sebelum jajan."
      />

      <label className="mb-4 block">
        <span className="sr-only">Cari warung</span>
        <input
          className={`${inputClass} h-11`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari nama warung..."
        />
      </label>

      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
        {['', ...categories].map((item) => {
          const isActive = category === item;

          return (
            <button
              key={item || 'semua'}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={isActive}
              className={`h-9 rounded-full border px-4 text-sm font-semibold transition ${
                isActive
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-surface text-text hover:border-primary/50'
              }`}
            >
              {item || 'Semua'}
            </button>
          );
        })}
      </div>

      {error && !hasLoadError ? (
        <div className="mb-4">
          <Alert tone="error">{error}</Alert>
        </div>
      ) : null}

      <div aria-busy={isLoading}>
        {isLoading && stalls.length === 0 ? (
          <LoadingPanel message="Memuat daftar warung..." />
        ) : hasLoadError ? (
          <EmptyState
            icon={Store}
            title="Daftar warung belum bisa dimuat"
            message={error ?? 'Periksa koneksimu lalu coba lagi.'}
            action={
              <Button variant="secondary" onClick={() => void load()} disabled={isLoading}>
                {isLoading ? <Spinner /> : <RefreshCw className="size-4" aria-hidden="true" />}
                Coba Lagi
              </Button>
            }
          />
        ) : visibleStalls.length === 0 ? (
          <EmptyState
            icon={Store}
            title="Warung tidak ditemukan"
            message={
              hasFilter
                ? 'Coba ubah kata kunci atau pilih kategori lain.'
                : 'Belum ada warung yang terdaftar.'
            }
            action={
              hasFilter ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Reset Filter
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleStalls.map((stall) => (
              <StallCard key={stall.id} stall={stall} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
