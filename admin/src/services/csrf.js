// The CSRF token lives only in memory (never localStorage). After a page
// refresh it is restored by calling the "me" endpoint, see AuthContext.
let token = null;

export const getCsrfToken = () => token;
export const setCsrfToken = (value) => {
  token = value;
};
export const clearCsrfToken = () => {
  token = null;
};
