// AdminConDetail.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { fetchContractDetail, clearContractCache } from './adminContractApi';
import detail from './AdminConDetail.module.css';
import styles from '../AdminLayout.module.css';

// 계약 상태 · 구분(DB 값) → 화면 글자
const STATUS_TEXT = {
    APPLIED: '계약 신청', REVIEWING: '승인 처리 중', ACTIVE: '계약 완료',
    CANCELED: '계약 취소', TERMINATED: '중도 해지', EXPIRED: '계약 종료',
};
const TYPE_TEXT = { NEW: '신규', RENEWAL: '연장' };

// 5000000 → '5,000,000'
const num = (n) => (n === null || n === undefined ? '-' : Number(n).toLocaleString());

// '2026-10-23' → '2026년 10월 23일'
const krDate = (ymd) => {
    const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : '-';
};

// 계약 번호 표시: 신청 연도 + 번호 → '2026-001'
const contractNo = (contractId, appliedAt) => `D-${String(appliedAt || '').slice(0, 4)}-${String(contractId).padStart(3, '0')}`;

// 이름 / 값 한 줄 (span 두 개 = 한 줄)
const InfoRow = ({ label, value }) => (
    <div className={detail.row}>
        <span className={detail.label}>{label}</span>
        <span className={detail.value}>{value || '-'}</span>
    </div>
);

// 관리자 - 계약 상세 보기
const AdminConDetail = () => {
    const { contractId } = useParams();   // 주소의 /admin/conListStatus/:contractId
    const navigate = useNavigate();
    const [data, setData] = useState(null);   // { contract, member, room }
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');       // 승인 결과 · 서버 문구 (검정)
    const [approving, setApproving] = useState(false);   // 승인 요청 중 (중복 클릭 막기)

    // GET /api/admin/contracts/{contractId} → 계약 + 임차인(member) + 건물·방(housing)
    // (같은 계약을 30초 안에 다시 열면 서버에 다시 묻지 않음 - 개발 모드에서 두 번 실행될 때도 1번만 요청)
    const load = () => fetchContractDetail(contractId)
        .then(setData)
        .catch(err => setError(err.response?.data?.message || '계약 정보를 불러오지 못했습니다.'));

    useEffect(() => { load(); }, [contractId]);

    const goList = () => navigate('/admin/conListStatus');

    // [승인] 클릭 → POST /api/admin/contracts/{contractId}/approve
    // 승인 처리 중(REVIEWING) 계약만 승인 가능 (백엔드 규칙) → 승인되면 계약 완료(ACTIVE)가 되고 방 상태도 계약됨으로 바뀜
    const approve = async () => {
        if (approving) return;
        setApproving(true);
        setMessage('');
        try {
            await axios.post(`/api/admin/contracts/${contractId}/approve`);
            clearContractCache();   // 상태가 바뀌었으니 기억해 둔 목록·상세를 지우고 새로 받음
            await load();   // 바뀐 상태로 다시 불러오기
            setMessage('승인되었습니다.');
        } catch (err) {
            setMessage(err.response?.data?.message || '승인하지 못했습니다.');
        } finally {
            setApproving(false);
        }
    };

    if (error) return <div className={detail.reset}><p className={detail.message}>{error}</p></div>;
    if (!data) return <div className={detail.reset}><p className={detail.message}>불러오는 중입니다...</p></div>;

    const { contract: c, member: m, room: r } = data;
    const feeManwon = c.maintenanceFee ? Number(c.maintenanceFee) / 10000 : 'OO';   // 150000 → 15

    // 맨 위 회색 요약칸
    const summary = [
        { label: '계약 목록 ID', value: contractNo(c.contractId, c.appliedAt) },
        { label: '계약 상태',    value: STATUS_TEXT[c.contractStatus] || c.contractStatus, small: true },
        { label: '보증금 금액',  value: num(c.deposit) },
        { label: '월세',         value: num(c.monthlyRent) },
        { label: '관리비',       value: num(c.maintenanceFee) },
    ];

    // 계약 정보 (왼쪽 칸 / 오른쪽 칸)
    const contractLeft = [
        { label: '건물 이름', value: r?.buildingName },
        { label: '방 번호',   value: r?.roomNumber && `${r.roomNumber}호` },
    ];
    const contractRight = [
        { label: '계약기간', value: `${krDate(c.moveInDate)} ~ ${krDate(c.endDate)}` },
        { label: '계약상태', value: STATUS_TEXT[c.contractStatus] || c.contractStatus },
        { label: '계약구분', value: TYPE_TEXT[c.contractType] || c.contractType },
    ];

    // 임차인 정보 (member)
    const tenant = [
        { label: '이름',     value: m?.name },
        { label: '이메일',   value: m?.email },
        { label: '연락처',   value: m?.phone },
        { label: '생년월일', value: m?.birthDate },
    ];

    // 특약사항 (고정 문장 - 계약서와 같음)
    const specialTerms = [
        '임대인은 잔금 지급일까지 등기부상 근저당권 등 권리관계를 현 상태로 유지하며, 이를 위반할 경우 임차인은 계약을 해제할 수 있다.',
        '임차인은 임대인의 사전 서면 동의 없이 건물의 구조를 변경하거나 전대할 수 없다.',
        '계약 기간 중 발생하는 소모품 교체 및 경미한 수선은 임차인이, 건물 주요 설비(보일러, 배관, 누수 등)의 수리는 임대인이 부담한다.',
        `관리비는 매월 ${feeManwon}만 원으로 하며, 전기·가스·수도 요금은 임차인이 실사용량에 따라 별도 납부한다.`,
        '임차인은 계약 종료 시 원상복구 후 명도하며, 통상적인 사용에 따른 마모는 원상복구 범위에서 제외한다.',
    ];

    return (
        <div className={detail.reset}>
            <div className={detail.titleRow}>
                <h2 className={styles.pageTitle}>계약 상세 보기</h2>
                <div className={detail.btnGroup}>
                    <button type="button" className={detail.listBtn} onClick={goList}>목록</button>
                    {/* 승인: 승인 처리 중(REVIEWING) 상태일 때만 누를 수 있음 */}
                    <button type="button" className={detail.listBtn} onClick={approve}
                            disabled={approving || c.contractStatus !== 'REVIEWING'}>
                        {approving ? '승인 중...' : '승인'}
                    </button>
                </div>
            </div>

            {message && <p className={detail.message}>{message}</p>}

            {/* 요약 (회색 칸) */}
            <div className={detail.summary}>
                {summary.map(s => (
                    <div key={s.label} className={detail.sumItem}>
                        <p className={detail.sumLabel}>{s.label}</p>
                        <p className={s.small ? detail.sumSmall : detail.sumValue}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* 계약 정보 + 임차인 정보 */}
            <div className={detail.boxRow}>
                <div className={`${detail.box} ${detail.contractBox}`}>
                    <p className={detail.boxTitle}>계약 정보</p>
                    <div className={detail.cols}>
                        <div className={detail.col}>
                            {contractLeft.map(x => <InfoRow key={x.label} {...x} />)}
                        </div>
                        <div className={detail.col}>
                            {contractRight.map(x => <InfoRow key={x.label} {...x} />)}
                        </div>
                    </div>
                </div>

                <div className={`${detail.box} ${detail.tenantBox}`}>
                    <p className={detail.boxTitle}>임차인 정보</p>
                    <div className={detail.col}>
                        {tenant.map(x => <InfoRow key={x.label} {...x} />)}
                    </div>
                </div>
            </div>

            {/* 특약사항 */}
            <div className={detail.termsWrap}>
                <p className={detail.termsLabel}>특약사항</p>
                <ol className={detail.terms}>
                    {specialTerms.map((t, i) => <li key={i}>{t}</li>)}
                </ol>
            </div>
        </div>
    );
};

export default AdminConDetail;