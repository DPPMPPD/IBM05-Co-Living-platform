// adminContractApi.js
// 관리자 계약 화면들이 같이 쓰는 "잠깐 기억해 두는" 요청 함수
//
// 왜 필요한가
// - 계약 목록 화면 3개(목록 및 현황 / 진행현황 / 금액 관리)가 모두 같은 /rows를 부름
//   → 메뉴를 옮길 때마다 같은 목록을 서버에서 다시 받느라 3~4초씩 기다렸음
// - 개발 모드(StrictMode)에서는 화면이 두 번 실행되어 같은 요청이 2번씩 나갔음
// 그래서 받은 결과(또는 받는 중인 요청)를 30초 동안 기억해 두고, 그 사이 같은 요청은 서버에 다시 보내지 않음
//
// 주의: 30초 안에는 최신 변경이 바로 안 보일 수 있음
// - 관리자가 [승인]하면 clearContractCache()로 기억을 지워서 바로 반영함
// - 다른 사람이 결제한 내용은 최대 30초 뒤에 보임 (새로고침(F5)하면 바로 보임)
import axios from 'axios';

const KEEP_MS = 30 * 1000;   // 기억해 두는 시간 (30초)
const cache = new Map();     // 주소 → { at: 받은 시각, promise: 요청 }

// 같은 주소를 30초 안에 다시 부르면 서버에 보내지 않고 기억해 둔 결과를 돌려줌
// 실패한 요청은 기억하지 않음 (다음에 다시 시도)
const getOnce = (url) => {
    const saved = cache.get(url);
    if (saved && Date.now() - saved.at < KEEP_MS) return saved.promise;

    const promise = axios.get(url).then(res => res.data);
    cache.set(url, { at: Date.now(), promise });
    promise.catch(() => {
        if (cache.get(url)?.promise === promise) cache.delete(url);
    });
    return promise;
};

// 전체 계약 + 건물명·호수·임차인 이름 → [{ contract, buildingName, roomNumber, tenantName }, ...]
export const fetchContractRows = () => getOnce('/api/admin/contracts/rows');

// 계약 1건 상세 → { contract, member, room }
export const fetchContractDetail = (contractId) => getOnce(`/api/admin/contracts/${contractId}`);

// 계약 상태가 바뀌었을 때(승인 등) 기억해 둔 결과를 모두 지움 → 다음 요청은 서버에서 새로 받음
export const clearContractCache = () => cache.clear();
