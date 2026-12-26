import axios from 'axios';
const apiClient = axios.create({
  // The Vercel deployment hosts the UI and API at the same origin.
  baseURL: '',
  withCredentials: true,
  timeout: 90000
});
apiClient.interceptors.request.use(config => {
  if (/^\/(auth|user)\//.test(config.url)) config.url = '/api' + config.url;
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && !/\/auth\//.test(error.config?.url || '')) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/') window.location.assign('/');
    }
    return Promise.reject(error);
  }
);
export default apiClient;
