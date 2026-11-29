import React, { useEffect, useState } from 'react';
import { fetchContractRows } from './adminContractApi';   // 같은 목록을 30초 동안 다시 받지 않음
import layout from '../AdminLayout.module.css';
import styles from './AdminConStatus.module.css';
import AdminConStatusPopup from './AdminConStatusPopup';

// 한 페이지에 보여줄 계약 수 (피그마: 13줄)
const PAGE_SIZE = 13;

// 계약 상태 → 목록의 "계약상태" 글자 (피그마)
const STATUS_TEXT = {
    APPLIED: '계약 신청',
    REVIEWING: '승인 처리 중',
    ACTIVE: '계약 완료',
    CANCELED: '계약 취소',
    EXPIRED: '계약 종료',
    TERMINATED: '중도 해지',
};

// 상단 카드 (피그마 순서) - 맨 앞 '전체'는 status가 null (모든 계약)
const CARDS = [
    { label: '전체',        status: null },
    { label: '계약신청',    status: 'APPLIED' },
    { label: '승인 처리 중', status: 'REVIEWING' },
    { label: '계약완료',    status: 'ACTIVE' },
    { label: '계약취소',    status: 'CANCELED' },
    { label: '계약종료',    status: 'EXPIRED' },
];

// "2026-10-23T14:20:00" → "2026.10.23 14:20"
const fmtDateTime = (v) => (v ? v.slice(0, 16).replace('T', ' ').replace(/-/g, '.') : '-');

// "2026-10-23" → "2026년 10월 23일"
const fmtKorDate = (v) => {
    if (!v) return '';
    const [y, m, d] = v.split('-');
    return `${y}년 ${Number(m)}월 ${Number(d)}일`;
};

// 방 번호 뒤에 "호"가 없으면 붙임
const fmtRoom = (v) => (!v ? '-' : String(v).endsWith('호') ? v : `${v}호`);

const AdminConStatus = () => {

    const [all, setAll] = useState(null);              // 전체 계약 (불러오기 전 null) - 이름·건물·방번호 포함
    const [filter, setFilter] = useState(null);        // 선택한 카드의 상태 (null = 전체)
    const [page, setPage] = useState(0);               // 0부터 시작
    const [selectedId, setSelectedId] = useState(null); // 상세 팝업에 띄울 계약 id

    // 처음 한 번 전체 계약을 요청 1번으로 받음 (/api/admin/contracts/rows)
    // 예전: 카드 숫자 6번 + 목록 1번 + 줄마다 상세 13번 = 20번, 카드·페이지를 누를 때마다 14번씩 다시
    // 지금: 1번만 받고 카드 숫자·필터·페이지 나누기는 화면에서 계산 (카드·페이지를 눌러도 요청 없음)
    useEffect(() => {
        let ignore = false;   // 화면을 떠난 뒤 늦게 온 응답은 버림
        fetchContractRows()
            .then(data => {
                if (ignore) return;
                // 서버 응답 한 줄 = { contract: {...계약 정보}, buildingName, roomNumber, tenantName }
                setAll(data.map(r => ({
                    ...r.contract,
                    memberName: r.tenantName,
                    buildingName: r.buildingName ?? r.contract.buildingName,
                    roomNumber: r.roomNumber ?? r.contract.roomNumber,
                })));
            })
            .catch(() => { if (!ignore) setAll([]); });
        return () => { ignore = true; };
    }, []);

    // 카드 숫자: 상태별 개수 ('전체'는 모든 계약) - 불러오기 전에는 '-'
    const counts = {};
    if (all) {
        CARDS.forEach(card => {
            counts[card.label] = card.status ? all.filter(c => c.contractStatus === card.status).length : all.length;
        });
    }

    // 선택한 카드로 거른 뒤 13줄씩 나눔
    const filtered = (all || []).filter(c => !filter || c.contractStatus === filter);
    const list = {
        content: filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
        totalElements: filtered.length,
        totalPages: Math.ceil(filtered.length / PAGE_SIZE),
    };

    // 같은 카드를 다시 누르면 선택 해제
    const pickCard = (status) => {
        setFilter(prev => (prev === status ? null : status));
        setPage(0);
    };

    // 페이지 버튼은 5개씩 (현재 페이지가 가운데 오도록 이동)
    const first = Math.max(0, Math.min(page - 2, list.totalPages - 5));
    const pages = Array.from({ length: Math.min(5, list.totalPages) }, (_, i) => first + i);

    return (
        <>
            <h2 className={layout.pageTitle}>계약별 진행 현황</h2>

            <ul className={styles.cards}>
                {CARDS.map(card => (
                    <li
                        key={card.label}
                        className={[
                            styles.card,
                            filter === card.status && styles.cardOn,
                        ].filter(Boolean).join(' ')}
                        onClick={() => pickCard(card.status)}
                    >
                        <p className={styles.cardLabel}>{card.label}</p>
                        <p className={styles.cardCount}>
                            {counts[card.label] !== undefined ? counts[card.label] : '-'}건
                        </p>
                    </li>
                ))}
            </ul>

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>번호</th>
                        <th>이름</th>
                        <th>건물 이름</th>
                        <th>방번호</th>
                        <th>계약기간</th>
                        <th>계약상태</th>
                        <th>상태변경일시</th>
                    </tr>
                </thead>
                <tbody>
                    {all === null && <tr><td colSpan={7}>불러오는 중입니다...</td></tr>}
                    {all !== null && list.content.length === 0 && <tr><td colSpan={7}>계약이 없습니다.</td></tr>}
                    {list.content.map((c, i) => (
                        <tr key={c.contractId} onClick={() => setSelectedId(c.contractId)}>
                            <td>{page * PAGE_SIZE + i + 1}</td>
                            <td>{c.memberName || '-'}</td>
                            <td>{c.buildingName || '-'}</td>
                            <td>{fmtRoom(c.roomNumber)}</td>
                            <td>{fmtKorDate(c.moveInDate)} ~ {fmtKorDate(c.endDate)}</td>
                            <td>{STATUS_TEXT[c.contractStatus] || c.contractStatus}</td>
                            <td>{fmtDateTime(c.lastChangedAt || c.confirmedAt || c.canceledAt || c.appliedAt)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <ul className={styles.paging}>
                {pages.map(p => (
                    <li key={p}>
                        <button
                            type="button"
                            className={p === page ? `${styles.pageBtn} ${styles.pageOn}` : styles.pageBtn}
                            onClick={() => setPage(p)}
                        >
                            {p + 1}
                        </button>
                    </li>
                ))}
            </ul>

            {selectedId && (
                <AdminConStatusPopup contractId={selectedId} onClose={() => setSelectedId(null)} />
            )}
        </>
    );
};

export default AdminConStatus;