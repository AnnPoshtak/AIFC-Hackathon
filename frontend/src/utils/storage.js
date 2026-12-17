const STORAGE_KEYS = {
  TOKEN: 'cq_token',
  USER: 'cq_user',
};

export const authStorage = {
  getToken: () => localStorage.getItem(STORAGE_KEYS.TOKEN),
  
  setSession: (token, user) => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  clearSession: () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  },
};