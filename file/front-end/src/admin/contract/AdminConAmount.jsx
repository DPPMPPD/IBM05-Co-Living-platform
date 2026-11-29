// AdminConAmount.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { fetchContractDetail } from './adminContractApi';
import amount from './AdminConAmount.module.css';
import styles from '../AdminLayout.module.css';

// 계약 상태 · 구분 · 청구서(DB 값) → 화면 글자
const STATUS_TEXT = {
    APPLIED: '계약 신청', REVIEWING: '승인 처리 중', ACTIVE: '계약 완료',
    CANCELED: '계약 취소', TERMINATED: '중도 해지', EXPIRED: '계약 종료',
};
const TYPE_TEXT = { NEW: '신규계약', RENEWAL: '연장계약' };
const PAYMENT_TEXT = { UNPAID: '미납', PAID: '완료', OVERDUE: '연체', CANCELED: '계약취소로 납부취소' };
// 청구서 하나에 들어 있는 항목: 첫 납부 = 보증금 + 월세 + 관리비, 월 납부 = 월세 + 관리비 (같은 청구서의 항목은 같은 청구서ID)
const BILL_ITEMS = { INITIAL: ['보증금', '월세', '관리비'], MONTHLY: ['월세', '관리비'] };
const BILL_PAGE_SIZE = 4;   // 청구 내역 한 페이지에 보여줄 줄 수

// 5000000 → '5,000,000원'
const won = (n) => (n === null || n === undefined || n === '' ? '-' : `${Number(n).toLocaleString()}원`);
// 5000000 → '5,000,000 원' (계약 금액 정보 칸)
const wonGap = (n) => (n === null || n === undefined || n === '' ? '-' : `${Number(n).toLocaleString()} 원`);

// '2026-10-23' → '2026년 10월 23일'
const krDate = (v) => {
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : '-';
};
// '2026-11-30' → '2026.11.30' / 날짜가 없으면 '-'
const dotDate = (v) => {
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}.${m[2]}.${m[3]}` : '-';
};
// 청구월 '2026-11' + 입주일의 일(日) → '2026.11.23' (그 달에 없는 날이면 말일)
const periodDate = (period, moveIn) => {
    const p = String(period || '').match(/^(\d{4})-(\d{2})/);
    const d = String(moveIn || '').match(/^\d{4}-\d{2}-(\d{2})/);
    if (!p) return '-';
    const last = new Date(Number(p[1]), Number(p[2]), 0).getDate();
    const day = Math.min(d ? Number(d[1]) : 1, last);
    return `${p[1]}.${p[2]}.${String(day).padStart(2, '0')}`;
};

// 번호 표시: 계약 'D-2026-001' / 청구서 'B-2026-002'
const pad3 = (n) => String(n).padStart(3, '0');
const contractNo = (c) => `D-${String(c.appliedAt || '').slice(0, 4)}-${pad3(c.contractId)}`;
const billNo = (b) => `B-${String(b.billingPeriod || '').slice(0, 4)}-${pad3(b.billId)}`;

// 처음 보여줄 청구서: 안 낸 것(미납·연체) 중 가장 오래된 것, 없으면 가장 최근 것
const pickBill = (bills) =>
    bills.find(b => b.billStatus === 'UNPAID' || b.billStatus === 'OVERDUE') || bills[bills.length - 1] || null;

// 이름 / 값 한 줄
const InfoRow = ({ label, tall, children }) => (
    <div className={tall ? `${amount.row} ${amount.rowTall}` : amount.row}>
        <span className={amount.label}>{label}</span>
        <span className={amount.value}>{children}</span>
    </div>
);

// 관리자 - 계약금액상세 (조회만: 금액은 신청할 때 방 금액으로 정해지므로 여기서 고치지 않음)
const AdminConAmount = () => {
    const { contractId } = useParams();   // 주소의 /admin/conAmount/:contractId
    const navigate = useNavigate();

    const [data, setData] = useState(null);       // { contract, member, room }
    const [bills, setBills] = useState([]);       // 이 계약의 청구서들 (오래된 순)
    const [billId, setBillId] = useState(null);   // 납부 상태 칸에 보여줄 청구서
    const [billPage, setBillPage] = useState(0);   // 청구 내역 페이지 (0부터)
    const [error, setError] = useState('');

    // 계약 상세 + 청구서 불러오기 (청구서가 실패해도 계약은 보여줌)
    useEffect(() => {
        const load = async () => {
            setError('');
            const [d, b] = await Promise.allSettled([
                fetchContractDetail(contractId),   // 30초 안에 같은 계약이면 서버에 다시 묻지 않음
                axios.get(`/api/admin/contracts/${contractId}/bills`),
            ]);
            if (d.status !== 'fulfilled') {
                setError(d.reason.response?.data?.message || '계약 정보를 불러오지 못했습니다.');
                return;
            }
            const billList = b.status === 'fulfilled' ? b.value.data : [];
            setData(d.value);
            setBills(billList);
            setBillId(pickBill(billList)?.billId ?? null);
            setBillPage(0);
        };
        load();
    }, [contractId]);

    if (error) return <div className={amount.reset}><p className={amount.message}>{error}</p></div>;
    if (!data) return <div className={amount.reset}><p className={amount.message}>불러오는 중입니다...</p></div>;

    const { contract: c, member: m } = data;
    const bill = bills.find(b => b.billId === billId);
    // 청구 내역 줄: 청구서마다 항목(보증금·월세·관리비)별로 한 줄씩
    const billRows = bills.flatMap(b => (BILL_ITEMS[b.billType] || [b.billType]).map(item => ({ bill: b, item })));
    const billPages = Math.max(1, Math.ceil(billRows.length / BILL_PAGE_SIZE));
    const pageRows = billRows.slice(billPage * BILL_PAGE_SIZE, (billPage + 1) * BILL_PAGE_SIZE);

    // 계약 금액 (contract DB - 신청할 때 housing 방 금액을 그대로 저장한 값)
    const amounts = [
        { label: '보증금', value: wonGap(c.deposit) },
        { label: '월세',   value: wonGap(c.monthlyRent) },
        { label: '관리비', value: wonGap(c.maintenanceFee) },
    ];

    return (
        <div className={amount.reset}>
            <div className={amount.titleRow}>
                <h2 className={styles.pageTitle}>계약금액상세</h2>
                <button type="button" className={amount.listBtn} onClick={() => navigate('/admin/conAmount')}>목록</button>
            </div>

            {/* 요약 (회색 칸) */}
            <div className={amount.summary}>
                <div className={`${amount.sumItem} ${amount.sumId}`}>
                    <p className={amount.sumLabel}>계약 ID</p>
                    <p className={amount.sumBig}>{contractNo(c)}</p>
                </div>
                <div className={`${amount.sumItem} ${amount.sumPerson}`}>
                    <p className={amount.sumLabel}>계약자</p>
                    <p className={amount.sumText}>{m?.name || '-'}</p>
                    <p className={amount.sumText}>{m?.phone || '-'}</p>
                </div>
                <div className={`${amount.sumItem} ${amount.sumWide}`}>
                    <p className={amount.sumLabel}>계약기간</p>
                    <p className={amount.sumText}>{krDate(c.moveInDate)} ~ {krDate(c.endDate)}</p>
                </div>
                <div className={`${amount.sumItem} ${amount.sumState}`}>
                    <p className={amount.sumLabel}>계약 상태</p>
                    <p className={amount.badge}>{STATUS_TEXT[c.contractStatus] || c.contractStatus}</p>
                </div>
                <div className={`${amount.sumItem} ${amount.sumType}`}>
                    <p className={amount.sumLabel}>계약 구분</p>
                    <p className={amount.badge}>{TYPE_TEXT[c.contractType] || c.contractType}</p>
                </div>
            </div>

            {/* 계약 금액 정보 + 납부 상태 */}
            <div className={`${amount.boxRow} ${amount.rowTop}`}>
                <div className={`${amount.box} ${amount.mainBox}`}>
                    <p className={amount.boxTitle}>계약 금액 정보</p>
                    <div className={amount.amountList}>
                        {amounts.map(a => (
                            <div key={a.label} className={amount.amountRow}>
                                <span className={amount.amountLabel}>{a.label}</span>
                                <span className={amount.amountValue}>{a.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={`${amount.box} ${amount.sideBox}`}>
                    <p className={amount.boxTitle}>납부 상태</p>
                    {!bill && <p className={amount.empty}>청구서가 없습니다.</p>}
                    {bill && (
                        <div className={amount.cols}>
                            <div className={amount.col}>
                                <InfoRow label="납부상태" tall>
                                    <span className={amount.tag}>{PAYMENT_TEXT[bill.billStatus] || bill.billStatus}</span>
                                </InfoRow>
                                <InfoRow label="청구ID">{billNo(bill)}</InfoRow>
                                <InfoRow label="납부기한">{dotDate(bill.dueDate)}</InfoRow>
                            </div>
                            <div className={`${amount.col} ${amount.colRight}`}>
                                <InfoRow label="청구금액">{won(bill.amount)}</InfoRow>
                                <InfoRow label="납부일">{dotDate(bill.paidAt)}</InfoRow>
                                {/* 연체 상태면 일수를 항상 표시 (0일 포함), 연체가 아니면 '-' */}
<InfoRow label="연체일수">{bill.billStatus === 'OVERDUE' ? `${Number(bill.overdueDays) || 0}일` : '-'}</InfoRow>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 청구 내역 */}
            <div className={`${amount.boxRow} ${amount.rowBottom}`}>
                <div className={`${amount.box} ${amount.fullBox}`}>
                    <p className={amount.boxTitle}>청구 내역</p>
                    <table className={amount.table}>
                        <thead>
                            <tr>
                                <th>청구서ID</th><th>청구기간</th><th>항목</th><th>납부기한</th><th>납부일</th><th>납부상태</th>
                            </tr>
                        </thead>
                        <tbody>
                            {billRows.length === 0 && <tr><td colSpan={6}>청구서가 없습니다.</td></tr>}
                            {pageRows.map(({ bill: b, item }) => (
                                <tr key={`${b.billId}-${item}`} onClick={() => setBillId(b.billId)}>
                                    <td>{billNo(b)}</td>
                                    <td>{periodDate(b.billingPeriod, c.moveInDate)}</td>
                                    <td>{item}</td>
                                    <td>{b.dueDate ? `${dotDate(b.dueDate)}까지` : '-'}</td>
                                    <td>{dotDate(b.paidAt)}</td>
                                    <td>{PAYMENT_TEXT[b.billStatus] || b.billStatus}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className={amount.arrows}>
                        <button type="button" onClick={() => setBillPage(Math.max(0, billPage - 1))}>&lt;</button>
                        <button type="button" className={amount.pageNum}>{billPage + 1}</button>
                        <button type="button" onClick={() => setBillPage(Math.min(billPages - 1, billPage + 1))}>&gt;</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminConAmount;