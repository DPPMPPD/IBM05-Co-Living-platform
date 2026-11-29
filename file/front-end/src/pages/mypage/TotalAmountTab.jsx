import React, { useEffect, useState } from 'react';
import axios from 'axios';
import mypage from './Mypage.module.css';
import styles from './TotalAmountTab.module.css';
import TotalAmountPopup from './TotalAmountPopup';

// 청구서 상태(BillStatus, contract-service enum) → 제목 옆 태그 글자 (색은 모든 상태가 같음)
const BILL_STATUS = {
    UNPAID: '미납',
    PAID: '납부 완료',
    OVERDUE: '연체',
    CANCELED: '취소',
};
const statusText = (status) => BILL_STATUS[status] || '상태 확인';

// 결제 버튼을 누를 수 있는 상태 (백엔드 Bill.requirePayable과 같음)
const PAYABLE = ['UNPAID', 'OVERDUE'];

// 5000000 → '5,000,000원'
const won = (n) => (n === null || n === undefined || n === '' ? '-' : `${Number(n).toLocaleString()}원`);

// Date → '2026-10'
const toYm = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

// '2026-11-23' → '2026.11.23'
const fullDot = (ymd) => String(ymd).slice(0, 10).replace(/-/g, '.');

// '2026-11-10' → '26.11.10'
const shortDot = (ymd) => String(ymd).slice(2, 10).replace(/-/g, '.');

// 마이페이지 - 청구 내역 조회 (월세 청구서)
//
// 쓰는 API (contract-service, 게이트웨이 /api/payments/**)
//   GET  /api/payments/bills/me          내 청구서 목록 (BillResponse[])
//   POST /api/payments/kakao/approve     카카오 결제 승인 { paymentId, pgToken }
//   POST /api/payments/kakao/cancel|fail 결제창에서 취소·실패 { paymentId }
const TotalAmountTab = () => {
    const [selectedMonth, setSelectedMonth] = useState(toYm(new Date()));   // 선택한 청구 월 '2026-10'
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [popup, setPopup] = useState(null);   // 결제 팝업 { bill, result } (null이면 닫힘)

    // 내 청구서 불러오기 (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
    // pickMonth가 true면(처음 열 때, 결제 후 돌아왔을 때) 보여줄 달을 자동으로 고름
    const fetchBills = async (pickMonth = false) => {
        setError('');
        try {
            const res = await axios.get('/api/payments/bills/me');
            const list = Array.isArray(res.data) ? res.data : [];
            setBills(list);

            // 낼 청구서가 있으면 그 달, 없으면 가장 최근 청구서의 달을 선택
            if (pickMonth) {
                const sorted = [...list].sort((a, b) => b.billingPeriod.localeCompare(a.billingPeriod));
                const first = sorted.find(b => PAYABLE.includes(b.billStatus)) || sorted[0];
                if (first) setSelectedMonth(first.billingPeriod);
            }
        } catch (err) {
            console.error('청구서 조회 실패:', err);
            setError(err.response?.status === 401
                ? '로그인이 필요합니다.'
                : (err.response?.data?.message || '청구 내역을 불러오지 못했습니다.'));
        } finally {
            setLoading(false);
        }
    };

    // 카카오 결제창에서 돌아왔을 때: 승인(approve) 또는 취소·실패 알림 → 결과 팝업
    // 카카오 → /payments/kakao/{success|cancel|fail}?paymentId=..&pg_token=..
    //       → KakaoPayReturn(App.jsx)이 /mypage/total-amount?kakao=..&paymentId=..&pg_token=.. 로 넘겨 줌
    const finishKakao = async (kakao, paymentId, pgToken) => {
        let result = 'fail';
        let month = null;
        try {
            if (kakao === 'success' && pgToken) {
                const res = await axios.post('/api/payments/kakao/approve', { paymentId: Number(paymentId), pgToken });
                if (res.data.paymentStatus === 'PAID') result = 'success';   // 카카오 승인이 거절되면 FAILED로 옴
                month = res.data.billingPeriod;
            } else {
                const type = kakao === 'cancel' ? 'cancel' : 'fail';
                const res = await axios.post(`/api/payments/kakao/${type}`, { paymentId: Number(paymentId) });
                month = res.data.billingPeriod;
            }
        } catch (err) {
            console.error('결제 확인 실패:', err);
        }
        if (month) setSelectedMonth(month);
        await fetchBills(!month);
        setPopup({ bill: null, result });
    };

    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        const kakao = q.get('kakao');
        const paymentId = q.get('paymentId');

        // 카카오 결제창에서 돌아온 경우 (새로고침해도 다시 승인하지 않도록 주소의 값을 지움)
        // history.state를 그대로 넘겨야 react-router 기록이 깨지지 않음
        if (['success', 'cancel', 'fail'].includes(kakao) && paymentId) {
            window.history.replaceState(window.history.state, '', window.location.pathname);
            finishKakao(kakao, paymentId, q.get('pg_token'));
            return;
        }
        fetchBills(true);
    }, []);

    // 선택한 달의 청구서 (같은 달에 여러 장이면 서버 순서상 가장 최근 것)
    const bill = bills.find(b => b.billingPeriod === selectedMonth);

    const [year, month] = selectedMonth.split('-').map(Number);

    // 화살표: 이전 달 / 다음 달
    const moveMonth = (offset) => setSelectedMonth(toYm(new Date(year, month - 1 + offset, 1)));

    // 월 버튼 12개: 선택한 달이 항상 7번째 (앞 6개월 + 선택한 달 + 뒤 5개월)
    const months = Array.from({ length: 12 }, (_, i) => {
        const d = new Date(year, month - 1 + i - 6, 1);
        return { value: toYm(d), label: `${d.getMonth() + 1}월` };
    });

    // 계약기간: 계약 시작일(입주일) ~ 계약 종료일
    const contractPeriod = bill?.moveInDate && bill?.endDate
        ? `${fullDot(bill.moveInDate)} ~ ${fullDot(bill.endDate)}`
        : '-';

    // 납부기한(후불): 납부 마감일(dueDate)이 있는 달의 1일 ~ 마감일 (예: 11월분 → 12.01 ~ 12.10)
    const next = new Date(year, month, 1);
    const dueEnd = bill?.dueDate || `${toYm(next)}-10`;
    const dueStart = `${String(dueEnd).slice(0, 7)}-01`;

    // 보증금(첫 청구서 INITIAL만 값이 있음) + 월세 + 관리비
    // 총액은 실제 결제 금액과 같아야 하므로 백엔드가 계산한 amount를 그대로 씀
    const deposit = Number(bill?.deposit || 0);
    const monthlyRent = Number(bill?.monthlyRent || 0);
    const maintenanceFee = Number(bill?.maintenanceFee || 0);
    const totalAmount = Number(bill?.amount ?? deposit + monthlyRent + maintenanceFee);

    // 결제 결과 팝업 [확인] → 서버 값으로 다시 맞춤
    const handlePaid = () => fetchBills();

    return (
        <>
        <div className={`${mypage.pagecon} ${styles.TotalAmountTab}`}>

            {/* 제목 + 상태 태그 */}
            <div className={styles.titleArea}>
                <p className={styles.title}>월세 청구서</p>
                {bill && <span className={styles.titleTag}>{statusText(bill.billStatus)}</span>}
            </div>

            {/* 연월 화살표 */}
            <div className={styles.monthNav}>
                <button type="button" onClick={() => moveMonth(-1)} aria-label="이전 달">
                    <svg width="12" height="19" viewBox="0 0 12 19" fill="none" stroke="#000" strokeWidth="2">
                        <path d="M10.5 1 2 9.5 10.5 18" />
                    </svg>
                </button>
                <p>{year}년 {month}월</p>
                <button type="button" onClick={() => moveMonth(1)} aria-label="다음 달">
                    <svg width="12" height="19" viewBox="0 0 12 19" fill="none" stroke="#000" strokeWidth="2">
                        <path d="M1.5 1 10 9.5 1.5 18" />
                    </svg>
                </button>
            </div>

            {/* 월 버튼 */}
            <div className={styles.monthBtns}>
                {months.map(m => (
                    <button key={m.value} type="button"
                            className={m.value === selectedMonth ? styles.on : ''}
                            onClick={() => setSelectedMonth(m.value)}>
                        {m.label}
                    </button>
                ))}
            </div>

            {loading && <p className={styles.message}>청구 내역을 불러오는 중입니다.</p>}
            {!loading && error && <p className={styles.message}>{error}</p>}
            {!loading && !error && !bill && <p className={styles.message}>해당 월의 청구 내역이 없습니다.</p>}

            {bill && (
                <>
                    {/* 이용기간 */}
                    <div className={styles.periodBox}>
                        <span>이용기간</span>
                        <span>{contractPeriod}</span>
                    </div>

                    {/* 금액 정보 */}
                    <div className={styles.amountBox}>
                        <div className={styles.amountInfo}>
                            <p className={styles.amountTitle}>금액 정보</p>
                            <dl>
                                {deposit > 0 && <div><dt>보증금</dt><dd>{won(deposit)}</dd></div>}
                                <div><dt>월세</dt><dd>{won(monthlyRent)}</dd></div>
                                <div><dt>관리비</dt><dd>{won(maintenanceFee)}</dd></div>
                                <div><dt>납부기한</dt><dd className={styles.due}>{shortDot(dueStart)} ~ {shortDot(dueEnd)}</dd></div>
                            </dl>
                        </div>

                        <div className={styles.totalBox}>
                            <p className={styles.totalLabel}><span>{month}월</span><span>납부금액</span></p>
                            <p className={styles.totalPrice}>{totalAmount.toLocaleString()} 원</p>
                        </div>
                    </div>

                    {/* 결제 버튼 (미납·연체일 때만 누를 수 있고, 나머지 상태는 흐리게 막아 둠) */}
                    <div className={styles.payArea}>
                        <button type="button" className={styles.payBtn}
                                disabled={!PAYABLE.includes(bill.billStatus)}
                                onClick={() => setPopup({ bill: { ...bill, totalAmount }, result: null })}>
                            결제
                        </button>
                    </div>
                </>
            )}
        </div>

        {/* 팝업은 본문 카드 바깥에 둠: 카드 안의 p 규칙이 팝업 글자 간격을 바꾸지 않게 */}
        {popup && (
            <TotalAmountPopup bill={popup.bill} result={popup.result}
                              onClose={() => setPopup(null)} onPaid={handlePaid} />
        )}
        </>
    );
};

export default TotalAmountTab;