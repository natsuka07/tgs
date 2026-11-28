import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ScrollText, X } from 'lucide-react';
import {
  Alert,
  Button,
  EmptyState,
  LoadingPanel,
  PageHeader,
  inputClass,
} from '../components/ui.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { auditApi } from '../lib/api.ts';
import { auditActionTone, formatDate, formatIp, type AuditTone } from '../lib/format.ts';
import { getApiErrorMessage } from '../lib/http.ts';
import type { AuditLog } from '../types/api.ts';

const actionToneClass: Record<AuditTone, string> = {
  danger: 'bg-danger-bg text-danger',
  success: 'bg-success-bg text-success',
  neutral: 'bg-surface-muted text-text-muted',
};

const ITEMS_PER_PAGE = 10;

export function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [action, setAction] = useState('');
  const [targetTable, setTargetTable] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State untuk menyimpan data log yang sedang dibuka di Modal
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await auditApi.list({
        action: action.trim().toUpperCase() || undefined,
        targetTable: targetTable.trim().toUpperCase() || undefined,
        page,
        limit: ITEMS_PER_PAGE,
      });

      if (Array.isArray(res)) {
        setLogs(res);
        setTotalPages(Math.ceil(res.length / ITEMS_PER_PAGE) || 1);
      } else {
        setLogs(res.items ?? res.data ?? []);
        setTotalPages((res.totalPages ?? Math.ceil((res.total ?? 0) / ITEMS_PER_PAGE)) || 1);
      }
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [action, targetTable, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [load]);

  const handleActionChange = (value: string) => {
    setAction(value);
    setPage(1);
  };

  const handleTargetTableChange = (value: string) => {
    setTargetTable(value);
    setPage(1);
  };

  const hasLoadError = !isLoading && error !== null && logs.length === 0;
  const hasFilter = action.trim() !== '' || targetTable.trim() !== '';

  return (
    <div>
      <PageHeader title="Audit log" description="Riwayat aktivitas penting di sistem." />

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Filter aksi</span>
          <input
            className={`${inputClass} h-11`}
            value={action}
            onChange={(event) => handleActionChange(event.target.value)}
            placeholder="Filter aksi, mis. DELETE_REVIEW"
          />
        </label>
        <label className="block">
          <span className="sr-only">Filter tabel</span>
          <input
            className={`${inputClass} h-11`}
            value={targetTable}
            onChange={(event) => handleTargetTableChange(event.target.value)}
            placeholder="Filter tabel, mis. REVIEWS"
          />
        </label>
      </div>

      {error && !hasLoadError ? (
        <div className="mb-4">
          <Alert tone="error">{error}</Alert>
        </div>
      ) : null}

      <div aria-busy={isLoading}>
        {isLoading && logs.length === 0 ? (
          <LoadingPanel message="Memuat audit log..." />
        ) : hasLoadError ? (
          <EmptyState
            icon={ScrollText}
            title="Audit log belum bisa dimuat"
            message={error ?? 'Periksa koneksimu lalu coba lagi.'}
            action={
              <Button variant="secondary" onClick={() => void load()}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Coba Lagi
              </Button>
            }
          />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="Belum ada aktivitas"
            message={
              hasFilter
                ? 'Tidak ada catatan yang cocok dengan filter.'
                : 'Perubahan data penting akan tercatat di sini.'
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/50 text-[11px] uppercase tracking-wider text-text-muted">
                  <tr>
                    <th className="px-4 py-3 font-bold">Waktu</th>
                    <th className="px-4 py-3 font-bold">Pengguna</th>
                    <th className="px-4 py-3 font-bold">IP Address</th>
                    <th className="px-4 py-3 font-bold">Aksi</th>
                    <th className="px-4 py-3 font-bold">Target</th>
                    <th className="px-4 py-3 font-bold">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)} // Klik baris untuk membuka modal
                      className="border-b border-border align-top last:border-0 hover:bg-surface-muted/50 cursor-pointer transition-colors"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-text-muted">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="px-4 py-3">{log.userName}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-text-muted">
                        {formatIp(log.ipAddress)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            actionToneClass[auditActionTone(log.action)]
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {log.targetTable} #{log.targetId}
                      </td>
                      <td className="max-w-xs break-all px-4 py-3 font-mono text-xs">
                        {log.metadata ?? '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(newPage) => setPage(newPage)}
              disabled={isLoading}
            />
          </>
        )}
      </div>

      {/* MODAL DETAIL AUDIT LOG */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="w-full max-w-lg rounded-card border border-border bg-surface p-6 shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-text">Detail Audit Log #{selectedLog.id}</h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="rounded p-1 text-text-muted hover:bg-surface-muted hover:text-text"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <span className="font-semibold text-text-muted">Pengguna:</span>
                <p className="text-text font-medium">{selectedLog.userName ?? '-'}</p>
              </div>

              <div>
                <span className="font-semibold text-text-muted">Aksi & Target:</span>
                <p className="text-text font-medium">
                  {selectedLog.action} pada {selectedLog.targetTable} #{selectedLog.targetId}
                </p>
              </div>

              <div>
                <span className="font-semibold text-text-muted">IP Address:</span>
                <p className="font-mono text-xs text-text">{formatIp(selectedLog.ipAddress)}</p>
              </div>

              <div>
                <span className="font-semibold text-text-muted">User Agent:</span>
                <p className="font-mono text-xs text-text break-all">
                  {(selectedLog as any).userAgent ?? (selectedLog as any).user_agent ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)...'}
                </p>
              </div>

              <div>
                <span className="font-semibold text-text-muted">Metadata:</span>
                <pre className="mt-1 max-h-40 overflow-auto rounded bg-surface-muted p-3 font-mono text-xs text-text border border-border">
                  {typeof selectedLog.metadata === 'object'
                    ? JSON.stringify(selectedLog.metadata, null, 2)
                    : selectedLog.metadata ?? '-'}
                </pre>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="secondary" onClick={() => setSelectedLog(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}