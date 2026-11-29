import React, { useEffect, useState } from 'react';
import axios from 'axios';
import mypage from './Mypage.module.css';
import styles from './AccountMyPropertyTab.module.css';

// 마이페이지 - 계약 상태 조회 (GET /api/contracts/me)

// 계약 상태(ContractStatus, contract-service enum) → 단계 진행
//  steps   : 화면에 보여줄 단계 글자
//  done    : 완료한 단계 수 (보라 원 + 체크)
//  current : true면 done 다음 단계가 '진행 중' (보라 원), false면 회색 원
const FLOW = {
    // 신청 → 입금 대기 → 입금 완료 → 승인 처리중 → 계약 완료
    APPLIED:    { steps: 'APPLY', done: 1, current: true },       // 신청 완료, 입금 대기 중
    REVIEWING:  { steps: 'APPLY', done: 3, current: true },       // 입금 완료, 관리자 승인 처리 중
    // 계약 완료 → 계약 종료 / 중도 해지
    ACTIVE:     { steps: 'END',       done: 1, current: false },  // 계약 완료(거주 중)
    EXPIRED:    { steps: 'END',       done: 2, current: false },  // 계약 종료
    TERMINATED: { steps: 'TERMINATE', done: 2, current: false },  // 중도 해지
    // 신청 → 취소 (결제 전 취소 · 미입금 자동 취소)
    CANCELED:   { steps: 'CANCEL', done: 2, current: false },     // 취소
};

const STEP_TEXT = {
    APPLY:     ['신청', '입금 대기', '입금 완료', '승인 처리중', '계약 완료'],
    END:       ['계약 완료', '계약 종료'],
    TERMINATE: ['계약 완료', '중도 해지'],
    CANCEL:    ['신청', '취소'],
};

// 피그마 원 위치 (본문 왼쪽 기준 px)
const STEP_LEFT = {
    APPLY:     [60, 276, 478, 700, 912],
    END:       [82, 894],
    TERMINATE: [82, 894],
    CANCEL:    [82, 894],
};

const CIRCLE = 125;   // 원 지름

// 내 계약 여러 개 중 보여줄 1개: 승인 처리중 > 신청 > 계약 완료 > 가장 최근
// (서버가 최근 계약부터 보내 주므로 list[0]이 가장 최근)
// (거주 중에 연장 계약을 신청하면, 연장 계약이 확정될 때까지 연장 계약의 진행 상태를 보여줌)
const pickContract = (list) => {
    for (const status of ['REVIEWING', 'APPLIED', 'ACTIVE']) {
        const found = list.find(c => c.contractStatus === status);
        if (found) return found;
    }
    return list[0] || null;
};

// 체크 표시
const Check = () => (
    <svg className={styles.check} width={CIRCLE} height={CIRCLE} viewBox={`0 0 ${CIRCLE} ${CIRCLE}`}>
        <polyline points="22,61 51,90 96,39" fill="none" stroke="#9B8EC7" strokeWidth="10" />
    </svg>
);

const AccountMyPropertyTab = () => {
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 내 계약 상태 불러오기 (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
    useEffect(() => {
        axios.get('/api/contracts/me')
            .then(res => {
                const list = Array.isArray(res.data) ? res.data : [];
                setStatus(pickContract(list)?.contractStatus || '');
            })
            .catch(err => {
                console.error('계약 상태 조회 실패:', err);
                setError(err.response?.status === 401
                    ? '로그인이 필요합니다.'
                    : (err.response?.data?.message || '계약 상태를 불러오지 못했습니다.'));
            })
            .finally(() => setLoading(false));
    }, []);

    const flow = FLOW[status];
    const texts = flow ? STEP_TEXT[flow.steps] : [];
    const lefts = flow ? STEP_LEFT[flow.steps] : [];

    // 안내 문구 (불러오는 중 / 오류 / 계약 없음)
    let notice = '';
    if (loading) notice = '불러오는 중입니다...';
    else if (error) notice = error;
    else if (!flow) notice = '계약 정보가 없습니다.';

    return (
        <div className={`${mypage.pagecon} ${styles.accountMyPropertyTab}`}>
            <p className={styles.title}>내 상태 조회</p>

            {notice ? (
                <p className={styles.notice}>{notice}</p>
            ) : (
                <div className={`${styles.steps} ${flow.steps !== 'APPLY' ? styles.stepsEnd : ''}`}>
                    {texts.map((text, i) => {
                        const isDone = i < flow.done;
                        const isOn = isDone || (flow.current && i === flow.done);   // 보라색(완료·진행 중)
                        return (
                            <React.Fragment key={text}>
                                {i > 0 && (
                                    <div className={styles.line}
                                        style={{ left: lefts[i - 1] + CIRCLE, width: lefts[i] - lefts[i - 1] - CIRCLE }} />
                                )}
                                <div className={styles.step} style={{ left: lefts[i] }}>
                                    <div className={`${styles.circle} ${isOn ? styles.circleOn : ''}`}>
                                        {isDone && <Check />}
                                    </div>
                                    <p className={`${styles.label} ${isOn ? styles.labelOn : ''}`}>{text}</p>
                                </div>
                            </React.Fragment>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AccountMyPropertyTab;