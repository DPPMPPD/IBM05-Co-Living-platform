import React, { useEffect, useState } from 'react';
import axios from 'axios';
import mypage from './Mypage.module.css';
import styles from './BillListTab.module.css';
import ReceiptPopup from './ReceiptPopup';

const PAGE_SIZE = 10;   // 한 페이지에 보여줄 줄 수

// Date → 'YYYY-MM-DD'
const toYmd = (d) => {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
};

// 오늘에서 days일 / months개월 전 'YYYY-MM-DD'
const daysAgo = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return toYmd(d); };
const monthsAgo = (months) => { const d = new Date(); d.setMonth(d.getMonth() - months); return toYmd(d); };

// 조회 기간 버튼 (from: 시작일 계산, null이면 '전체')
const RANGES = [
    { key: 'all', text: '전체' },
    { key: 'week', text: '최근 1주일', from: () => daysAgo(7) },
    { key: 'month', text: '최근 1개월', from: () => monthsAgo(1) },
    { key: '3month', text: '최근 3개월', from: () => monthsAgo(3) },
    { key: 'custom', text: '직접 선택' },
];
const ALL_FROM = '2000-01-01';   // '전체'일 때 시작일

// 화면 글자 바꾸기
const BILL_TYPE_TEXT = { INITIAL: '최초 입금', MONTHLY: '월세' };
const METHOD_TEXT = { KAKAO_PAY: '카카오페이', CARD: '카드', FAKE_PG: '테스트 결제' };
const PAY_STATUS_TEXT = { PAID: '결제완료', FAILED: '결제실패', CANCELED: '결제취소', READY: '결제대기' };

// 5000000 → '5,000,000원'
const won = (n) => `${Number(n).toLocaleString()}원`;

// '2026-11-26T14:20:05' → '2026.11.26 14:20'
const dotDateTime = (v) => {
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    return m ? `${m[1]}.${m[2]}.${m[3]} ${m[4]}:${m[5]}` : '-';
};

// 청구서 번호 표시: 청구 월 '2026-11' + 7 → 'B-2026-007'
const billNo = (billId, billingPeriod) => `B-${String(billingPeriod || '').slice(0, 4)}-${String(billId).padStart(3, '0')}`;
// 결제 번호 표시: 결제일 '2026-11-26...' + 3 → 'P-2026-003'
const payNo = (paymentId, paidAt) => `P-${String(paidAt || '').slice(0, 4)}-${String(paymentId).padStart(3, '0')}`;

// 마이페이지 - 결제 내역 조회
const BillListTab = () => {
    const [range, setRange] = useState('3month');       // 선택한 조회 기간 버튼
    const [from, setFrom] = useState(monthsAgo(3));     // 시작일
    const [to, setTo] = useState(toYmd(new Date()));    // 종료일
    const [rows, setRows] = useState([]);               // 표에 보여줄 줄들
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [receipt, setReceipt] = useState(null);       // 영수증 팝업에 보여줄 결제 (null이면 닫힘)

    // 기간 버튼 클릭 → 날짜칸 채우기 ('직접 선택'은 날짜칸을 그대로 둠)
    const selectRange = (r) => {
        setRange(r.key);
        if (r.key === 'all') { setFrom(ALL_FROM); setTo(toYmd(new Date())); }
        else if (r.from) { setFrom(r.from()); setTo(toYmd(new Date())); }
    };

    // 날짜칸을 직접 바꾸면 '직접 선택'으로
    const changeDate = (setter) => (e) => { setter(e.target.value); setRange('custom'); };

    // [조회] → 결제 내역 + 미결제 청구서를 합쳐서 표 만들기
    // (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
        const search = async (f = from, t = to) => {
        if (f > t) return setError('시작일이 종료일보다 늦을 수 없습니다.');
        setLoading(true);
        setError('');
        try {
            const [payRes, billRes] = await Promise.all([
                axios.get('/api/payments/me', { params: { from: f, to: t } }),
                axios.get('/api/payments/bills/me'),
            ]);

            // 청구서 번호 → 청구서 (보증금·월세·관리비가 DB에 칸별로 따로 저장되어 있음)
            const billMap = {};
            billRes.data.forEach(b => { billMap[b.billId] = b; });

            // 청구서 1장을 '보증금 / 월세 / 관리비' 줄로 나누기 (0원인 항목은 뺌)
            const splitParts = (bill, fallbackType, fallbackAmount) => {
                if (!bill) return [{ name: BILL_TYPE_TEXT[fallbackType] || fallbackType, amount: fallbackAmount }];
                return [
                    { name: '보증금', amount: bill.deposit },
                    { name: '월세',   amount: bill.monthlyRent },
                    { name: '관리비', amount: bill.maintenanceFee },
                ].filter(part => Number(part.amount) > 0);
            };

            // 1) 결제가 있는 청구서 → 항목별로 여러 줄
            const paidRows = payRes.data.flatMap(p => {
                const parts = splitParts(billMap[p.billId], p.billType, p.amount);
                return parts.map((part, i) => ({
                    key: `p${p.paymentId}-${i}`,
                    sortDate: p.paidAt,
                    payment: p,
                    dateText: dotDateTime(p.paidAt),
                    billText: billNo(p.billId, p.billingPeriod),
                    content: part.name,
                    receiptContent: parts.map(x => x.name).join(' + '),   // 영수증: 결제 1건에 들어간 항목 전체
                    amountText: won(part.amount),
                    methodText: METHOD_TEXT[p.paymentMethod] || p.paymentMethod,
                    statusText: PAY_STATUS_TEXT[p.paymentStatus] || p.paymentStatus,
                    canReceipt: p.paymentStatus === 'PAID',
                }));
            });

            // 2) 아직 안 낸 청구서 (납부기한이 조회 기간 안에 있는 것만) → 항목별로 여러 줄
            const unpaidRows = billRes.data
                .filter(b => (b.billStatus === 'UNPAID' || b.billStatus === 'OVERDUE') && b.dueDate >= f && b.dueDate <= t)
                .flatMap(b => splitParts(b, b.billType, b.amount).map((part, i) => ({
                    key: `b${b.billId}-${i}`,
                    sortDate: b.dueDate,
                    payment: null,
                    dateText: '-',
                    billText: billNo(b.billId, b.billingPeriod),
                    content: part.name,
                    amountText: '-',
                    methodText: '-',
                    statusText: b.billStatus === 'OVERDUE' ? '연체' : '미결제',
                    canReceipt: false,
                })));

            // 날짜 최신순으로 섞어서 정렬
            const all = [...paidRows, ...unpaidRows].sort((a, b) => String(b.sortDate).localeCompare(String(a.sortDate)));
            setRows(all);
            setPage(1);
        } catch (err) {
            setError(err.response?.data?.message || '결제 내역을 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { search(); }, []);   // 화면이 처음 열릴 때 최근 3개월로 한 번

    const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <>
        <div className={mypage.pagecon}>
            <p className={styles.title}>결제 내역 조회</p>

            {/* 조회 기간 */}
            <div className={styles.filterBox}>
                <p className={styles.filterTitle}>조회 기간</p>

                <div className={styles.rangeBtns}>
                    {RANGES.map(r => (
                        <button key={r.key} type="button" className={range === r.key ? styles.on : ''} onClick={() => selectRange(r)}>
                            {r.text}
                        </button>
                    ))}
                </div>

                <div className={styles.dateRow}>
                    <input type="date" className={styles.dateInput} value={from} max={to} onChange={changeDate(setFrom)} />
                    <span className={styles.tilde}>~</span>
                    <input type="date" className={styles.dateInput} value={to} min={from} onChange={changeDate(setTo)} />
                    <button type="button" className={styles.searchBtn} onClick={() => search()}>조회</button>
                </div>
            </div>

            {error && <p className={styles.message}>{error}</p>}

            <p className={styles.total}>총 {rows.length}건</p>

            {/* 결제 내역 표 */}
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>결제일시</th><th>청구서ID</th><th>결제 내용</th><th>결제금액</th>
                        <th>결제수단</th><th>결제상태</th><th>영수증</th>
                    </tr>
                </thead>
                <tbody>
                    {loading && <tr><td colSpan={7}>불러오는 중입니다...</td></tr>}
                    {!loading && pageRows.length === 0 && <tr><td colSpan={7}>결제 내역이 없습니다.</td></tr>}
                    {!loading && pageRows.map(r => (
                        <tr key={r.key}>
                            <td>{r.dateText}</td>
                            <td>{r.billText}</td>
                            <td>{r.content}</td>
                            <td>{r.amountText}</td>
                            <td>{r.methodText}</td>
                            <td>{r.statusText}</td>
                            <td>
                                {r.canReceipt
                                    ? <button type="button" className={styles.detailBtn} onClick={() => setReceipt(r)}>상세보기</button>
                                    : '-'}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* 페이지 번호 */}
            <div className={styles.pages}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button key={n} type="button" className={page === n ? styles.on : ''} onClick={() => setPage(n)}>{n}</button>
                ))}
            </div>
        </div>

        {/* 팝업은 카드 바깥에 둠: 카드의 .card p 규칙이 팝업 글자 간격을 바꾸지 않게 */}
        {receipt && (
            <ReceiptPopup
                payNo={payNo(receipt.payment.paymentId, receipt.payment.paidAt)}
                billNo={receipt.billText}
                content={receipt.receiptContent}
                amount={receipt.payment.amount}
                method={receipt.methodText}
                approvalNo={receipt.payment.approvalNo}
                paidAt={receipt.dateText}
                onClose={() => setReceipt(null)}
            />
        )}
        </>
    );
};

export default BillListTab;