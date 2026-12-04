export const formatDateTime = (iso) => (iso ? new Date(iso).toLocaleString() : '-');

export const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '-');
export const shortDay = (dateKey) => String(Number(dateKey.slice(8)));
