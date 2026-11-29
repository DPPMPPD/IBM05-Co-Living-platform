import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import styles from './CancelPopup.module.css';

// '2026-11-06T11:03:12' → '2026년 11월 06일(금)'
const krDateWithDay = (value) => {
    const d = value ? new Date(value) : new Date();
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}년 ${mm}월 ${dd}일(${days[d.getDay()]})`;
};

// 계약 취소 팝업 (650 × 350)
// 팝업이 열리면 바로 서버에 취소 요청 → "취소가 완료되었습니다." + 취소일시
//
// 쓰는 곳에서 넘겨줄 것
//   contractId : 취소할 계약 번호
//   onClose    : 팝업 닫기
//   onCanceled : (선택) 취소 성공 후 [확인] 눌렀을 때 실행 - 예: 목록 새로고침
const CancelPopup = ({ contractId, onClose, onCanceled }) => {
    const [result, setResult] = useState(null);   // 취소 성공 응답
    const [error, setError] = useState('');       // 서버가 거절한 이유
    const sent = useRef(false);                   // 요청을 이미 보냈는지 (두 번 보내기 방지)

    // 팝업이 열리면 한 번만 POST /api/contracts/{contractId}/cancel
    // (개발 모드 StrictMode는 useEffect를 두 번 실행해서, sent로 막아 줌)
    // (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
    useEffect(() => {
        if (sent.current) return;
        sent.current = true;
        axios.post(`/api/contracts/${contractId}/cancel`)
            .then(res => setResult(res.data))
            .catch(err => setError(err.response?.data?.message || '취소에 실패했습니다. 잠시 후 다시 시도해주세요.'));
    }, [contractId]);

    const loading = !result && !error;   // 아직 응답 기다리는 중

    // [확인] 클릭: 성공했으면 부모에게 알리고 닫기
    const handleOk = () => {
        if (result) onCanceled?.(result);
        onClose();
    };

    return (
        <div className={styles.backdrop} onClick={loading ? undefined : handleOk}>
            <div className={`${styles.popup} ${styles.cancelPop}`} onClick={e => e.stopPropagation()}>
                {loading && <p className={styles.msg}>취소 처리 중입니다...</p>}

                {result && (
                    <>
                        <p className={styles.msg}>취소가 완료되었습니다.</p>
                        <p className={styles.sub}>취소일시 : {krDateWithDay(result.canceledAt)}</p>
                    </>
                )}

                {error && <p className={styles.msg}>{error}</p>}

                <div className={styles.okBox}>
                    <button type="button" className={styles.okBtn} onClick={handleOk} disabled={loading}>확인</button>
                </div>
            </div>
        </div>
    );
};

export default CancelPopup;