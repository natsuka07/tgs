import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, RefreshCw, Users } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  LoadingPanel,
  Modal,
  PageHeader,
  PasswordField,
  Spinner,
  inputClass,
} from '../components/ui.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { usersApi } from '../lib/api.ts';
import { formatDate, formatRole } from '../lib/format.ts';
import { getApiErrorMessage } from '../lib/http.ts';
import type { User, UserRole } from '../types/api.ts';

const roleTone: Record<UserRole, 'danger' | 'primary' | 'neutral'> = {
  admin: 'danger',
  owner: 'primary',
  customer: 'neutral',
};

const emptyOwnerForm = { name: '', email: '', password: '' };

export function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [ownerForm, setOwnerForm] = useState(emptyOwnerForm);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      setUsers(await usersApi.list());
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

  function openCreateOwner(): void {
    setOwnerForm(emptyOwnerForm);
    setModalError(null);
    setOwnerModalOpen(true);
  }

  function closeOwnerModal(): void {
    setOwnerModalOpen(false);
    setModalError(null);
  }

  async function handleCreateOwner(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setIsSaving(true);
    setModalError(null);
    setNotice(null);

    try {
      await usersApi.createOwner({
        name: ownerForm.name.trim(),
        email: ownerForm.email.trim(),
        password: ownerForm.password,
      });
      setOwnerModalOpen(false);
      setOwnerForm(emptyOwnerForm);
      setNotice('Akun pemilik warung berhasil dibuat.');
      await load();
    } catch (submitError) {
      setModalError(getApiErrorMessage(submitError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRoleChange(target: User, role: UserRole): Promise<void> {
    setBusyUserId(target.id);
    setError(null);
    setNotice(null);

    try {
      await usersApi.updateRole(target.id, role);
      setNotice(`Peran ${target.name} diubah menjadi ${formatRole(role)}.`);
      await load();
    } catch (updateError) {
      setError(getApiErrorMessage(updateError));
    } finally {
      setBusyUserId(null);
    }
  }

  const hasLoadError = !isLoading && error !== null && users.length === 0;

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Pengguna"
        description="Daftar akun terdaftar, ubah peran, atau buat akun pemilik warung."
        actions={
          <Button onClick={openCreateOwner}>
            <Plus className="size-4" aria-hidden="true" />
            Buat Akun Pemilik
          </Button>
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
        <LoadingPanel message="Memuat pengguna..." />
      ) : hasLoadError ? (
        <EmptyState
          icon={Users}
          title="Data pengguna belum bisa dimuat"
          message={error ?? 'Periksa koneksimu lalu coba lagi.'}
          action={
            <Button variant="secondary" onClick={() => void load()}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Coba Lagi
            </Button>
          }
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/50 text-[11px] uppercase tracking-wider text-text-muted">
              <tr>
                <th className="px-4 py-3 font-bold">Nama</th>
                <th className="px-4 py-3 font-bold">Email</th>
                <th className="hidden px-4 py-3 font-bold sm:table-cell">Dibuat</th>
                <th className="px-4 py-3 font-bold">Peran</th>
              </tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-semibold">{item.name}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-text-muted">{item.email}</td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-xs text-text-muted sm:table-cell">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Badge tone={roleTone[item.role]}>{formatRole(item.role)}</Badge>
                      {item.id === user.id ? (
                        <span className="text-[11px] text-text-muted">(akunmu)</span>
                      ) : (
                        <select
                          value={item.role}
                          disabled={busyUserId === item.id}
                          onChange={(event) =>
                            void handleRoleChange(item, event.target.value as UserRole)
                          }
                          className="h-8 rounded-control border border-border bg-surface px-2 text-xs"
                          aria-label={`Ubah peran ${item.name}`}
                        >
                          <option value="customer">{formatRole('customer')}</option>
                          <option value="owner">{formatRole('owner')}</option>
                          <option value="admin">{formatRole('admin')}</option>
                        </select>
                      )}
                      {busyUserId === item.id ? <Spinner className="size-3.5" /> : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {ownerModalOpen ? (
        <Modal
          title="Buat Akun Pemilik"
          onClose={closeOwnerModal}
          footer={
            <>
              <Button variant="secondary" onClick={closeOwnerModal} disabled={isSaving}>
                Batal
              </Button>
              <Button type="submit" form="owner-form" disabled={isSaving}>
                {isSaving ? <Spinner /> : null}
                Buat Akun
              </Button>
            </>
          }
        >
          <form
            id="owner-form"
            className="space-y-4"
            onSubmit={(event) => void handleCreateOwner(event)}
          >
            {modalError ? <Alert tone="error">{modalError}</Alert> : null}
            <Field label="Nama" htmlFor="owner-name">
              <input
                id="owner-name"
                className={inputClass}
                value={ownerForm.name}
                onChange={(event) => setOwnerForm({ ...ownerForm, name: event.target.value })}
                minLength={3}
                maxLength={100}
                required
              />
            </Field>
            <Field label="Email" htmlFor="owner-email">
              <input
                id="owner-email"
                type="email"
                className={inputClass}
                value={ownerForm.email}
                onChange={(event) => setOwnerForm({ ...ownerForm, email: event.target.value })}
                maxLength={150}
                required
              />
            </Field>
            <PasswordField
              id="owner-password"
              label="Password awal"
              hint="Minimal 8 karakter. Sampaikan ke pemilik melalui kanal aman."
              autoComplete="new-password"
              value={ownerForm.password}
              onChange={(event) => setOwnerForm({ ...ownerForm, password: event.target.value })}
              minLength={8}
              maxLength={72}
            />
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
