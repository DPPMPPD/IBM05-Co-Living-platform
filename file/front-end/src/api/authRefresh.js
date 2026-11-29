import axios from 'axios';

// ─────────────────────────────────────────────────────────────
// 리프레시 토큰으로 액세스 토큰을 다시 받는 공용 코드
//
// 배경
//  - 액세스 토큰(30분)은 sessionStorage 에만 있다. 만료되면 401 이 난다.
//  - 리프레시 토큰은 HttpOnly 쿠키(14일, Path=/api/auth)라 JS 로 읽을 수 없고,
//    POST /api/auth/refresh 를 호출하면 브라우저가 자동으로 실어 보낸다.
//  - 리프레시 토큰은 1회용이다. 서버가 꺼내 쓰고(getAndDelete) 새 토큰을 발급한다.
//    → 동시에 두 번 호출하면 두 번째는 실패하므로, 호출은 항상 하나만 공유한다.
// ─────────────────────────────────────────────────────────────

const AUTH_KEYS = ['accessToken', 'email', 'name', 'role'];

// 인터셉터가 없는 깨끗한 axios.
// 전역 axios 는 요청마다 (만료된) 토큰을 Authorization 에 붙이는데,
// 게이트웨이는 permitAll 경로라도 만료된 Bearer 토큰이 오면 401 로 막는다.
// 그래서 refresh 호출은 Authorization 없이 보낸다.
const plain = axios.create();

let refreshing = null;   // 진행 중인 refresh 요청 (있으면 모두 이 요청을 기다린다)

// 로그인 정보 지우기 + 헤더가 로그아웃 상태로 바뀌도록 알림
export const clearAuth = () => {
    try {
        AUTH_KEYS.forEach((key) => sessionStorage.removeItem(key));
        window.dispatchEvent(new Event('auth-change'));
    } catch { /* noop */ }
};

// 로그인 응답(accessToken, email, name, role)을 sessionStorage 에 저장
const saveAuth = (data) => {
    sessionStorage.setItem('accessToken', data.accessToken);
    sessionStorage.setItem('email', data.email);
    sessionStorage.setItem('name', data.name);
    sessionStorage.setItem('role', data.role);
    window.dispatchEvent(new Event('auth-change'));
};

// 새 액세스 토큰을 받아 저장하고, 토큰 문자열을 돌려준다. 실패하면 예외.
export function refreshAccessToken() {
    if (!refreshing) {
        refreshing = plain
            .post('/api/auth/refresh', null, { withCredentials: true })
            .then(({ data }) => {
                saveAuth(data);
                return data.accessToken;
            })
            .finally(() => {
                refreshing = null;
            });
    }
    return refreshing;
}

// JWT 의 exp(만료 시각)를 읽어 곧 만료되는지 확인한다. (서명 검증이 아니라 시간 확인만)
function isExpired(token, skewSeconds = 10) {
    try {
        const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const { exp } = JSON.parse(atob(payload));
        return !exp || exp * 1000 <= Date.now() + skewSeconds * 1000;
    } catch {
        return true;   // 읽을 수 없으면 만료된 것으로 보고 새로 받는다
    }
}

// 앱이 뜨기 전에 한 번 호출한다. (main.jsx)
//  - 토큰이 있고 아직 유효하면 아무것도 안 한다. (같은 탭에서 새로고침)
//  - 토큰이 없거나 만료됐으면 쿠키로 복구를 시도한다. (새 탭, 브라우저 재시작, 30분 경과)
//  - 쿠키도 없거나 만료됐으면 로그아웃 상태로 시작한다.
export async function restoreAuth() {
    const token = sessionStorage.getItem('accessToken');
    if (token && !isExpired(token)) return;

    try {
        await refreshAccessToken();
    } catch {
        if (token) clearAuth();   // 만료된 토큰이 남아 있었다면 로그아웃 처리
    }
}

// 로그인·가입·갱신·로그아웃 요청은 401 이 나도 다시 시도하지 않는다.
// (로그인 실패 401, refresh 자기 자신, 로그아웃 후 재시도 루프 방지)
const NO_RETRY = /\/api\/auth\/(login|signup|refresh|logout)(\?|$)/;

// 401 이 나면 refresh 를 한 번 시도하고, 성공하면 원래 요청을 새 토큰으로 다시 보낸다.
// 실패하면 로그아웃 처리한다.
export function installRefreshInterceptor(instance) {
    instance.interceptors.response.use(
        (res) => res,
        async (error) => {
            const { response, config } = error;

            if (response?.status !== 401 || !config) return Promise.reject(error);
            if (NO_RETRY.test(config.url ?? '')) return Promise.reject(error);
            if (config._retried) {                       // 새 토큰으로 다시 보냈는데도 401
                clearAuth();
                return Promise.reject(error);
            }
            // 로그인 상태가 아니었으면(토큰 없음) 갱신할 이유가 없다.
            if (!sessionStorage.getItem('accessToken')) return Promise.reject(error);

            try {
                const token = await refreshAccessToken();
                config._retried = true;
                config.headers.Authorization = `Bearer ${token}`;
                return instance(config);                 // 원래 요청 재시도
            } catch {
                clearAuth();
                return Promise.reject(error);
            }
        }
    );
}
