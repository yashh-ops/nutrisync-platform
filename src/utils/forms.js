// Puts backend validation errors onto the matching form fields (React Hook Form's setError).
export function applyApiError(error, setError, fieldMap = {}) {
  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    error.details.forEach((d) => {
      if (d.field) setError(fieldMap[d.field] ?? d.field, { type: 'server', message: d.message });
    });
    setError('root.server', { type: 'server', message: 'Please fix the highlighted fields.' });
    return;
  }
  setError('root.server', { type: 'server', message: error.message });
}
