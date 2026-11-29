import axios from 'axios';
import { installRefreshInterceptor } from './authRefresh';

// 로그인 정보는 팀 로그인(pages/member/Login.jsx)과 같은 sessionStorage 키를 사용한다.
// (accessToken, email, name, role) - 헤더/main.jsx 와 동일
const TOKEN_KEY = 'accessToken';
const AUTH_KEYS = ['accessToken', 'email', 'name', 'role'];

export const getToken = () => {
  try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
};

// 토큰이 만료(401)되었을 때 정리한다. 헤더가 로그아웃 상태로 바뀌도록 auth-change 이벤트도 보낸다.
export const clearAuth = () => {
  try {
    AUTH_KEYS.forEach((key) => sessionStorage.removeItem(key));
    window.dispatchEvent(new Event('auth-change'));
  } catch { /* noop */ }
};

// JWT를 자동으로 붙이는 axios 인스턴스 (상대 경로 /api/... 사용)
const client = axios.create();

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 이면 리프레시 토큰으로 갱신 후 재시도한다.
// (axios.create 로 만든 인스턴스에는 전역 axios 의 인터셉터가 적용되지 않아서 따로 붙인다)
installRefreshInterceptor(client);

export default client;
