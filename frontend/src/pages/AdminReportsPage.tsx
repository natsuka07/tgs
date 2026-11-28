import { useCallback, useEffect, useState } from 'react';
import { Flag as FlagIcon, MessageSquare, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  LoadingPanel,
  PageHeader,
  RatingStars,
} from '../components/ui.tsx';
import { flagsApi, reviewsApi } from '../lib/api.ts';
import { formatDate, formatFlagStatus } from '../lib/format.ts';
import { getApiErrorMessage } from '../lib/http.ts';
import type { Flag, FlagStatus, Review } from '../types/api.ts';

const flagTone: Record<FlagStatus, 'warning' | 'success' | 'neutral'> = {
  pending: 'warning',
  resolved: 'success',
  dismissed: 'neutral',
};

export function AdminReportsPage() {
  const [flags, setFlags] = useState<Flag[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deletingReview, setDeletingReview] = useState<Review | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [flagData, reviewData] = await Promise.all([flagsApi.list(), reviewsApi.manage()]);
      setFlags(flagData);
      setReviews(reviewData);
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

  async function handleFlagStatus(
    flag: Flag,
    status: Exclude<FlagStatus, 'pending'>,
  ): Promise<void> {
    setError(null);
    setNotice(null);

    try {
      await flagsApi.updateStatus(flag.id, status);
      setNotice(
        status === 'resolved'
          ? `Laporan dari ${flag.reporterName} sudah diselesaikan.`
          : `Laporan dari ${flag.reporterName} diabaikan.`,
      );
      await load();
    } catch (updateError) {
      setError(getApiErrorMessage(updateError));
    }
  }

  async function handleDeleteReview(): Promise<void> {
    if (!deletingReview) return;
    setIsDeleting(true);
    setModalError(null);

    try {
      await reviewsApi.remove(deletingReview.id);
      setDeletingReview(null);
      setNotice('Ulasan berhasil dihapus.');
      await load();
    } catch (deleteError) {
      setModalError(getApiErrorMessage(deleteError));
    } finally {
      setIsDeleting(false);
    }
  }

  const pendingFlags = flags.filter((flag) => flag.status === 'pending').length;
  const hasLoadError = !isLoading && error !== null && flags.length === 0 && reviews.length === 0;

  return (
    <div>
      <PageHeader
        title="Laporan"
        description={
          pendingFlags > 0
            ? `${pendingFlags} laporan menunggu peninjauan.`
            : 'Tinjau ulasan yang dilaporkan dan moderasi semua ulasan.'
        }
      />

      {error && !hasLoadError ? (
        <div className="mb-4">
          <Alert tone="error">{error}</Alert>
        </div>
      ) : null}
      {notice ? (
        <div className="mb-4">
          <Alert tone="success">{notice}</Alert>
        </div>
      ) : null}

      {isLoading ? (
        <LoadingPanel message="Memuat laporan..." />
      ) : hasLoadError ? (
        <EmptyState
          icon={ShieldCheck}
          title="Laporan belum bisa dimuat"
          message={error ?? 'Periksa koneksimu lalu coba lagi.'}
          action={
            <Button variant="secondary" onClick={() => void load()}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Coba Lagi
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              <FlagIcon className="size-5 text-primary" aria-hidden="true" />
              Laporan Ulasan
            </h2>
            {flags.length === 0 ? (
              <EmptyState
                icon={FlagIcon}
                title="Belum ada laporan"
                message="Belum ada ulasan yang dilaporkan pelanggan."
              />
            ) : (
              <div className="space-y-3">
                {flags.map((flag) => (
                  <Card key={flag.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="mb-0 text-sm font-bold">
                          {flag.stallName} &middot; dilaporkan oleh {flag.reporterName}
                        </p>
                        <p className="mb-0 text-[11px] text-text-muted">
                          {formatDate(flag.createdAt)}
                        </p>
                      </div>
                      <Badge tone={flagTone[flag.status]}>{formatFlagStatus(flag.status)}</Badge>
                    </div>
                    <p className="mb-1 mt-3 text-xs text-text-muted">
                      Isi ulasan: {flag.reviewComment || 'Tanpa komentar.'}
                    </p>
                    <p className="mb-3 text-xs text-text-muted">
                      Alasan laporan: {flag.reason || 'Tidak dicantumkan.'}
                    </p>
                    {flag.status === 'pending' ? (
                      <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                        <Button
                          variant="primary"
                          className="h-8"
                          onClick={() => void handleFlagStatus(flag, 'resolved')}
                        >
                          Tandai Selesai
                        </Button>
                        <Button
                          variant="secondary"
                          className="h-8"
                          onClick={() => void handleFlagStatus(flag, 'dismissed')}
                        >
                          Abaikan
                        </Button>
                      </div>
                    ) : null}
                  </Card>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              <MessageSquare className="size-5 text-primary" aria-hidden="true" />
              Semua Ulasan
            </h2>
            {reviews.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="Belum ada ulasan"
                message="Belum ada ulasan untuk ditinjau."
              />
            ) : (
              <div className="space-y-2">
                {reviews.map((review) => (
                  <Card key={review.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="mb-0 text-sm font-bold">
                          {review.userName} memberi ulasan untuk {review.stallName}
                        </p>
                        <p className="mb-0 text-[11px] text-text-muted">
                          {formatDate(review.createdAt)} &middot; {review.likeCount} suka
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <RatingStars rating={review.rating} />
                        <Button
                          variant="ghost"
                          className="h-8 px-2 text-danger hover:bg-danger-bg hover:text-danger"
                          onClick={() => {
                            setDeletingReview(review);
                            setModalError(null);
                          }}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          Hapus
                        </Button>
                      </div>
                    </div>
                    <p className="mb-0 mt-2 text-sm text-text-muted">
                      {review.comment || 'Tanpa komentar.'}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {deletingReview ? (
        <ConfirmDialog
          title="Hapus ulasan?"
          message={`Ulasan dari "${deletingReview.userName}" akan dihapus dan rating warung dihitung ulang.`}
          error={modalError}
          isBusy={isDeleting}
          onClose={() => {
            setDeletingReview(null);
            setModalError(null);
          }}
          onConfirm={() => void handleDeleteReview()}
        />
      ) : null}
    </div>
  );
}
