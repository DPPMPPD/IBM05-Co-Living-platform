import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './main.css'
import MobileMenuProvider from './contextApi/MobileMenuContext.jsx'
import OffCanvasProvider from './contextApi/OffCanvasContext.jsx'
import ScrollHideProvider from './contextApi/ScrollHideContext.jsx'
import PropertyFilterProvider from './contextApi/PropertyFilterContext.jsx'
import axios from 'axios';
import { installRefreshInterceptor, restoreAuth } from './api/authRefresh';

// 로그인 토큰이 있으면 모든 요청에 자동으로 붙임
axios.interceptors.request.use(config => {
    const token = sessionStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// 401 이면 리프레시 토큰으로 액세스 토큰을 다시 받아 원래 요청을 재시도한다.
// 갱신에 실패했을 때만 로그아웃 처리한다. (src/api/authRefresh.js)
installRefreshInterceptor(axios);

// 화면을 그리기 전에 로그인 상태를 복구한다. (새 탭·재시작·토큰 만료 후 새로고침)
// 먼저 끝내야 관리자 화면의 role 검사가 복구 전에 실행되어 튕기는 일이 없다.
restoreAuth().finally(() => {
ReactDOM.createRoot(document.getElementById('root')).render(
  <PropertyFilterProvider>
        <ScrollHideProvider>
          <OffCanvasProvider>
            <MobileMenuProvider>
              <React.StrictMode>
                <App />
              </React.StrictMode>
            </MobileMenuProvider>
          </OffCanvasProvider>
        </ScrollHideProvider>
  </PropertyFilterProvider>
)
})
