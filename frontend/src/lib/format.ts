import type { FlagStatus, UserRole } from '../types/api.ts';

const roleLabels: Record<UserRole, string> = {
  admin: 'Admin',
  owner: 'Pemilik Warung',
  customer: 'Pelanggan',
};

const flagStatusLabels: Record<FlagStatus, string> = {
  pending: 'Menunggu',
  resolved: 'Selesai',
  dismissed: 'Diabaikan',
};

export function formatRole(role: UserRole): string {
  return roleLabels[role];
}

export function formatFlagStatus(status: FlagStatus): string {
  return flagStatusLabels[status];
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string | null): string {
  if (!value) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function formatDateOnly(value: string | null): string {
  if (!value) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
  }).format(new Date(value));
}

export function formatRating(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function initials(name: string): string {
  return name.trim().charAt(0).toUpperCase();
}

const categoryEmojis: Record<string, string> = {
  bakso: '🍜',
  camilan: '🍢',
  mie: '🍜',
  minuman: '🧋',
  nasi: '🍛',
  sate: '🍢',
  soto: '🍲',
  western: '🍔',
};

export function categoryEmoji(category: string | null): string {
  return (category && categoryEmojis[category.trim().toLowerCase()]) || '🍽️';
}

// Alamat IPv4 yang dipetakan ke IPv6 (::ffff:1.2.3.4) ditampilkan sebagai IPv4 biasa.
export function formatIp(value: string | null): string {
  if (!value) return '-';
  return value.replace(/^::ffff:/i, '');
}

export type AuditTone = 'danger' | 'success' | 'neutral';

export function auditActionTone(action: string): AuditTone {
  if (action.startsWith('DELETE_')) return 'danger';
  if (action.startsWith('CREATE_')) return 'success';
  return 'neutral';
}
