// AdminConList.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { fetchContractRows } from './adminContractApi';   // 같은 목록을 30초 동안 다시 받지 않음
import list from './AdminConList.module.css';
import styles from '../AdminLayout.module.css';

const PAGE_SIZE = 13;   // 한 페이지에 보여줄 계약 수 (피그마: 13줄)

// 계약 상태(DB contract_status) → 화면 글자
const STATUS_TEXT = {
    APPLIED: '계약 신청', REVIEWING: '승인 처리 중', ACTIVE: '계약 완료',
    CANCELED: '계약 취소', TERMINATED: '중도 해지', EXPIRED: '계약 종료',
};

// 납부 상태(DB bill_status) → 화면 글자
const PAYMENT_TEXT = { UNPAID: '미납', PAID: '완료', OVERDUE: '연체', CANCELED: '계약취소로 납부취소' };

// '2025-11-09T13:17:35' → '2025년 11월 09일'
const shortDate = (v) => {
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : '-';
};

// '2025-11-09T13:17:35' → '2025-11-09' (검색용)
const isoDate = (v) => String(v || '').slice(0, 10);

// 관리자 - 계약 목록 (두 메뉴에서 같이 씀)
// - 계약 목록 및 현황: 마지막 칸 '계약 상태', 줄을 누르면 /admin/conListStatus/번호 (계약 상세)
// - 계약 금액 관리:   마지막 칸 '납부 상태', 줄을 누르면 /admin/conAmount/번호 (계약금액상세)
//   → App.jsx에서 statusType="payment"를 넘기면 납부 상태로 바뀜
const AdminConList = ({ title = '계약 목록 및 현황', basePath = '/admin/conListStatus', statusType = 'contract' }) => {
    const navigate = useNavigate();
    const isPayment = statusType === 'payment';
    const [rows, setRows] = useState([]);           // 전체 계약들 (최근 계약부터, 건물명·호수·임차인·납부 상태 포함)
    const [page, setPage] = useState(0);            // 현재 페이지 (화면에서 나눔, 0부터)
    const [keyword, setKeyword] = useState('');     // 검색칸에 입력 중인 글자
    const [search, setSearch] = useState('');       // [검색]을 눌러 적용된 글자
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 전체 계약 목록(건물명·호수·임차인 이름 포함)을 요청 1번으로 받음 + (금액 관리만) 납부 상태 1번
    // 서버(/api/admin/contracts/rows)가 housing·member에 ID를 묶어서 한 번씩만 물어보고 이름을 붙여 돌려줌
    // 모든 계약을 검색할 수 있도록 전체를 받은 뒤, 페이지 나누기는 화면에서 함
    // (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
    const load = async (isCanceled) => {
        setLoading(true);
        setError('');
        try {
            const data = await fetchContractRows();
            // 서버 응답 한 줄 = { contract: {...계약 정보}, buildingName, roomNumber, tenantName }
            const contracts = data.map(r => ({
                ...r.contract,
                buildingName: r.buildingName,
                roomNumber: r.roomNumber,
                tenantName: r.tenantName,
            }));

            // 납부 상태: 전체 계약 번호를 한 번에 보냄 (예: contractIds=1,2,3). 실패하면 '-'로 표시
            const paymentMap = {};
            if (isPayment && contracts.length > 0) {
                try {
                    const payRes = await axios.get('/api/admin/contracts/payment-status', {
                        params: { contractIds: contracts.map(c => c.contractId).join(',') },
                    });
                    payRes.data.forEach(x => { paymentMap[x.contractId] = x.paymentStatus; });
                } catch {
                    // 납부 상태만 못 불러온 경우: 목록은 그대로 보여줌
                }
            }

            if (isCanceled()) return;   // 화면이 이미 바뀌었으면 결과를 버림
            setRows(contracts.map(c => ({ ...c, paymentStatus: paymentMap[c.contractId] })));
        } catch (err) {
            if (isCanceled()) return;
            setError(err.response?.data?.message || '계약 목록을 불러오지 못했습니다.');
        } finally {
            if (!isCanceled()) setLoading(false);
        }
    };

    // 처음 한 번 전체 불러오기 (페이지 이동은 화면에서만)
    // canceled: 메뉴를 바꾸거나 개발 모드에서 두 번 실행될 때, 늦게 온 이전 결과가 화면을 덮지 않게 함
    useEffect(() => {
        let canceled = false;
        load(() => canceled);
        return () => { canceled = true; };
    }, [statusType]);

    // 마지막 칸 글자: 납부 상태 또는 계약 상태
    const statusText = (r) => (isPayment
        ? (PAYMENT_TEXT[r.paymentStatus] || '-')
        : (STATUS_TEXT[r.contractStatus] || r.contractStatus));

    // 검색: 전체 계약에서 건물 이름·방 번호·계약일·임차인·상태로 거르기 (영문은 대소문자 구분 없음)
    const filteredRows = rows.filter(r => {
        if (!search) return true;
        const text = [
            r.buildingName, r.roomNumber, r.roomNumber && `${r.roomNumber}호`,
            shortDate(r.appliedAt), isoDate(r.appliedAt),
            r.tenantName, statusText(r),
        ].join(' ');
        return text.toLowerCase().includes(search.toLowerCase());
    });

    // 화면에서 페이지 나누기
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
    const shownRows = filteredRows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    // 검색을 적용하면 첫 페이지로
    const applySearch = () => { setSearch(keyword.trim()); setPage(0); };

    return (
        <>
            <div className={list.titleRow}>
                <h2 className={styles.pageTitle}>{title}</h2>
                <div className={list.searchBox}>
                    <input
                        type="text"
                        className={list.searchInput}
                        placeholder="검색어를 입력하세요."
                        value={keyword}
                        onChange={e => setKeyword(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') applySearch(); }}
                    />
                    <button type="button" className={list.searchBtn} onClick={applySearch}>검색</button>
                </div>
            </div>

            {error && <p className={list.message}>{error}</p>}

            <table className={list.table}>
                <thead>
                    <tr>
                        <th>번호</th><th>건물 이름</th><th>방 번호</th><th>계약일</th><th>임차인</th><th>{isPayment ? '납부 상태' : '계약 상태'}</th>
                    </tr>
                </thead>
                <tbody>
                    {loading && <tr><td colSpan={6}>불러오는 중입니다...</td></tr>}
                    {!loading && shownRows.length === 0 && <tr><td colSpan={6}>계약이 없습니다.</td></tr>}
                    {!loading && shownRows.map((r, i) => (
                        // 줄을 누르면 상세 페이지로
                        <tr key={r.contractId} className={list.clickRow} onClick={() => navigate(`${basePath}/${r.contractId}`)}>
                            <td>{page * PAGE_SIZE + i + 1}</td>
                            <td>{r.buildingName || '-'}</td>
                            <td>{r.roomNumber ? `${r.roomNumber}호` : '-'}</td>
                            <td>{shortDate(r.appliedAt)}</td>
                            <td>{r.tenantName || '-'}</td>
                            <td>{statusText(r)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* 페이지 번호 (화면에는 1부터, 서버에는 0부터) */}
            <div className={list.pages}>
                {Array.from({ length: totalPages }, (_, i) => i).map(n => (
                    <button key={n} type="button" className={page === n ? list.on : ''} onClick={() => setPage(n)}>
                        {n + 1}
                    </button>
                ))}
            </div>
        </>
    );
};

export default AdminConList;