import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { fetchContractDetail } from './adminContractApi';
import styles from './AdminConStatusPopup.module.css';

// 계약 상태 → 팝업 글자 (공백 없음)
const STATUS_TEXT = {
    APPLIED: '계약신청',
    REVIEWING: '승인 처리 중',
    ACTIVE: '계약완료',
    CANCELED: '계약취소',
    TERMINATED: '중도해지',
    EXPIRED: '계약종료',
};

// 계약 상태별로 보여줄 진행 단계 (오래된 순, 간단히 2~3단계)
// 진행 중인 상태(신청·승인 처리 중)는 다음에 올 단계를 흐리게 함께 보여줌
const FLOW = {
    APPLIED:    ['APPLIED', 'REVIEWING'],
    REVIEWING:  ['APPLIED', 'REVIEWING', 'ACTIVE'],
    ACTIVE:     ['APPLIED', 'REVIEWING', 'ACTIVE'],
    CANCELED:   ['APPLIED', 'CANCELED'],
    EXPIRED:    ['ACTIVE', 'EXPIRED'],
    TERMINATED: ['ACTIVE', 'TERMINATED'],
};

// 청구서 상태(DB 값) → 납부 상태 글자
const PAY_TEXT = { UNPAID: '미납', PAID: '완료', OVERDUE: '연체', CANCELED: '계약취소로 납부취소' };

const won = (v) => (v === null || v === undefined ? '-' : `${Number(v).toLocaleString()}원`);
const num = (v) => (v === null || v === undefined ? '-' : Number(v).toLocaleString());

// "2026-10-23T14:20:00" → "2026.10.23 14:20"
const fmtDateTime = (v) => (v ? v.slice(0, 16).replace('T', ' ').replace(/-/g, '.') : '');
// "2026-10-23T14:20:00" → "2026.10.23"
const fmtDate = (v) => (v ? v.slice(0, 10).replace(/-/g, '.') : '-');

// "2026-10-23" → "2026년 10월 23일"
const fmtKorDate = (v) => {
    if (!v) return '';
    const [y, m, d] = v.split('-');
    return `${y}년 ${Number(m)}월 ${Number(d)}일`;
};

const fmtRoom = (v) => (!v ? '-' : String(v).endsWith('호') ? v : `${v}호`);

const AdminConStatusPopup = ({ contractId, onClose }) => {

    const [detail, setDetail] = useState(null);     // { contract, member, room }
    const [histories, setHistories] = useState([]); // 상태 변경 이력 (오래된 순)
    const [bills, setBills] = useState([]);         // 이 계약의 청구서들 (오래된 순)

    useEffect(() => {
        setDetail(null);
        fetchContractDetail(contractId)   // 30초 안에 같은 계약이면 서버에 다시 묻지 않음
            .then(setDetail)
            .catch(() => onClose());
        // 이력 API가 없거나 실패해도 팝업은 보여줌 (계약의 신청·확정 일시로 대신 채움)
        axios.get(`/api/admin/contracts/${contractId}/histories`)
            .then(res => setHistories(res.data))
            .catch(() => setHistories([]));
        // 첫 청구서의 납부 상태·납부일을 쓰기 위해 청구서도 불러옴 (실패해도 팝업은 보여줌)
        axios.get(`/api/admin/contracts/${contractId}/bills`)
            .then(res => setBills(res.data))
            .catch(() => setBills([]));
    }, [contractId]);

    if (!detail) return null;

    const { contract, member, room } = detail;
    const status = contract.contractStatus;

    // 첫 청구서 (최초 청구서 INITIAL, 없으면 맨 앞 청구서)
    const firstBill = bills.find(b => b.billType === 'INITIAL') || bills[0];

    // 상태별 변경 일시·처리자 (이력이 없으면 계약 정보·첫 청구서의 일시로 대신함)
    const found = {};
    histories.forEach(h => { found[h.contractStatus] = h; });
    const timeOf = (s) => {
        if (found[s]) return { at: found[s].changedAt, admin: found[s].changedBy };
        if (s === 'REVIEWING') return { at: firstBill?.paidAt };   // 승인 처리 중 = 첫 청구서 결제 시각
        if (s === 'APPLIED') return { at: contract.appliedAt };
        if (s === 'ACTIVE') return { at: contract.confirmedAt };
        if (s === 'CANCELED') return { at: contract.canceledAt };
        return {};
    };

    // 위 → 아래 순서로 보여줄 단계 (최근 단계가 맨 위)
    // 취소된 계약이라도 이미 입금했다면(승인 처리 중을 거쳤다면) 그 단계를 함께 보여줌
    const flow = status === 'CANCELED' && firstBill?.paidAt
        ? ['APPLIED', 'REVIEWING', 'CANCELED']
        : (FLOW[status] || [status]);
    const nowIdx = flow.indexOf(status);
    const rows = flow.map((s, i) => ({ label: STATUS_TEXT[s], status: s, next: i > nowIdx })).reverse();

    // 지금 상태 단계는 색을 채움
    const currentLabel = STATUS_TEXT[status];

    // 계약 번호: D-연도-번호(3자리)
    const code = `D-${(contract.appliedAt || '').slice(0, 4)}-${String(contract.contractId).padStart(3, '0')}`;

    // 입금 및 승인 현황: 납부상태·납부일 = 첫 청구서, 승인일 = 계약완료(ACTIVE) 시각
    const payText = firstBill ? (PAY_TEXT[firstBill.billStatus] || firstBill.billStatus) : '-';
    const paidAt = firstBill?.paidAt;
    const approvedAt = contract.confirmedAt || timeOf('ACTIVE').at;
    // 금액은 housing(방 정보)에서 받은 값을 우선 사용 (housing 조회 실패 시 계약에 저장된 값)
    const deposit = room?.deposit ?? contract.deposit;
    const monthlyRent = room?.monthlyRent ?? contract.monthlyRent;
    const maintenanceFee = room?.managementFee ?? contract.maintenanceFee;
    const payRows = [
        { name: '보증금', amount: deposit },
        { name: '월세',   amount: monthlyRent },
        { name: '관리비', amount: maintenanceFee },
    ];

    return (
        // 팝업 바깥(투명한 전체 화면)을 누르면 닫힘, 팝업 안쪽 클릭은 막음
        <div className={styles.overlay} onClick={onClose}>
        <div className={styles.popup} onClick={(e) => e.stopPropagation()}>

            <div className={styles.head}>
                <p className={styles.headTitle}>계약 상세</p>
                <div className={styles.headRow}>
                    <p className={styles.code}>{code}</p>
                    <span className={styles.titleTag}>{currentLabel}</span>
                </div>
            </div>

            <p className={styles.sub}>계약 정보</p>
            <dl className={styles.info}>
                <div><dt>이름</dt><dd>{member?.name || '-'}</dd></div>
                <div><dt>연락처</dt><dd>{member?.phone || '-'}</dd></div>
                <div><dt>방 이름</dt><dd>{room?.buildingName || contract.buildingName || '-'}</dd></div>
                <div><dt>방번호</dt><dd>{fmtRoom(room?.roomNumber || contract.roomNumber)}</dd></div>
                <div><dt>계약기간</dt><dd>{fmtKorDate(contract.moveInDate)} ~ {fmtKorDate(contract.endDate)}</dd></div>
                <div><dt>계약상태</dt><dd>{currentLabel}</dd></div>
            </dl>

            <hr className={styles.line} />

            <div className={styles.amountHead}>
                <p className={styles.sub}>계약 금액 정보</p>
            </div>
            <ul className={styles.amounts}>
                <li><span>보증금</span><p>{won(deposit)}</p></li>
                <li><span>월세</span><p>{won(monthlyRent)}</p></li>
                <li><span>관리비</span><p>{won(maintenanceFee)}</p></li>
            </ul>

            <p className={`${styles.sub} ${styles.payTitle}`}>입금 및 승인 현황</p>
            <table className={styles.payTable}>
                <thead>
                    <tr>
                        <th>항목</th><th>금액</th><th>납부상태</th><th>납부일</th><th>승인일</th>
                    </tr>
                </thead>
                <tbody>
                    {payRows.map(r => (
                        <tr key={r.name}>
                            <td>{r.name}</td>
                            <td>{num(r.amount)}</td>
                            <td>{payText}</td>
                            <td>{fmtDate(paidAt)}</td>
                            <td>{approvedAt && status !== 'APPLIED' && status !== 'REVIEWING' ? fmtDate(approvedAt) : '-'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <p className={`${styles.sub} ${styles.statusTitle}`}>계약 상태</p>
            <ul className={styles.steps}>
                {rows.map(row => {
                    const isCurrent = row.status === status;
                    const t = row.next ? {} : timeOf(row.status);
                    return (
                        <li key={row.label}>
                            <span className={isCurrent ? `${styles.pill} ${styles.pillOn}` : row.next ? `${styles.pill} ${styles.pillNext}` : styles.pill}>
                                {row.label}
                            </span>
                            {!isCurrent && t.at && (
                                <span className={styles.time}>
                                    {fmtDateTime(t.at)}{t.admin ? '(관리자)' : ''}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
        </div>
    );
};

export default AdminConStatusPopup;