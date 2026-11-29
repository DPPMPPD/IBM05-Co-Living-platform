// AdminConAmountList.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { fetchContractRows } from './adminContractApi';   // 같은 목록을 30초 동안 다시 받지 않음
import list from './AdminConList.module.css';   // 계약 목록과 같은 표 모양이라 CSS를 같이 씀
import styles from '../AdminLayout.module.css';

const PAGE_SIZE = 13;   // 한 페이지에 보여줄 계약 수

// 청구서 상태(DB 값) → 납부 상태 글자
const PAY_TEXT = { UNPAID: '미납', PAID: '완료', OVERDUE: '연체', CANCELED: '계약취소로 납부취소' };

// 서버가 정한 대표 납부 상태(payment-status 응답) → { key, text }
// 응답에 연체일수(overdueDays)가 있으면 '연체 (N일)'로 표시, 없으면 '연체'만 표시
const payStatus = (x) => {
    if (!x || !x.paymentStatus) return { key: 'NONE', text: '-' };
    const key = x.paymentStatus;
    if (key === 'OVERDUE' && Number(x.overdueDays) > 0) {
        return { key, text: `${PAY_TEXT.OVERDUE} (${Number(x.overdueDays)}일)` };
    }
    return { key, text: PAY_TEXT[key] || key };
};

// '2025-11-09T13:17:35' → '2025년 11월 09일'
const shortDate = (v) => {
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : '-';
};

// 관리자 - 계약 금액 관리 (목록)
// 줄을 누르면 /admin/conAmount/번호 (계약금액상세) · 마지막 칸 = 납부 상태
// 전체 계약을 한 번에 불러온 뒤 검색·페이지 나누기를 화면에서 함
const AdminConAmountList = () => {
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);           // 전체 계약들 (건물명·호수·임차인·납부 상태 포함)
    const [page, setPage] = useState(0);            // 현재 페이지 (화면에서 0부터)
    const [keyword, setKeyword] = useState('');     // 검색칸에 입력 중인 글자
    const [search, setSearch] = useState('');       // [검색]을 눌러 적용된 글자
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 요청 2번으로 끝:
    //   ① /api/admin/contracts/rows → 전체 계약 + 건물명·호수·임차인 이름 (서버가 housing·member에 묶어서 한 번씩만 물어봄)
    //   ② /api/admin/contracts/payment-status?contractIds=1,2,3 → 계약별 납부 상태를 한 번에
    // 예전: 계약마다 상세 1번 + 청구서 1번 → 계약 18건이면 36번 (브라우저가 6개씩만 보내서 줄을 섬)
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

            // 납부 상태: 실패하면 '-'로 표시하고 목록은 그대로 보여줌
            const payMap = {};
            if (contracts.length > 0) {
                try {
                    const payRes = await axios.get('/api/admin/contracts/payment-status', {
                        params: { contractIds: contracts.map(c => c.contractId).join(',') },
                    });
                    payRes.data.forEach(x => { payMap[x.contractId] = x; });
                } catch {
                    // 납부 상태만 못 불러온 경우
                }
            }

            if (isCanceled()) return;   // 화면이 이미 바뀌었으면 결과를 버림
            setRows(contracts.map(c => {
                const pay = payStatus(payMap[c.contractId]);
                return { ...c, payKey: pay.key, payText: pay.text };
            }));
        } catch (err) {
            if (isCanceled()) return;
            setError(err.response?.data?.message || '계약 목록을 불러오지 못했습니다.');
        } finally {
            if (!isCanceled()) setLoading(false);
        }
    };

    // 처음 한 번만 불러오기
    // canceled: 개발 모드에서 두 번 실행되거나 다른 메뉴로 이동했을 때, 늦게 온 이전 결과가 화면을 덮지 않게 함
    useEffect(() => {
        let canceled = false;
        load(() => canceled);
        return () => { canceled = true; };
    }, []);

    // 검색(건물명·호수·계약일·임차인·납부 상태)으로 거르기
    const shownRows = rows.filter(r => {
        if (!search) return true;
        const text = [r.buildingName, r.roomNumber && `${r.roomNumber}호`, shortDate(r.appliedAt), String(r.appliedAt || '').slice(0, 10), r.tenantName, r.payText].join(' ');
        return text.includes(search);
    });

    // 화면에서 페이지 나누기
    const totalPages = Math.max(1, Math.ceil(shownRows.length / PAGE_SIZE));
    const pageRows = shownRows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    // 검색을 적용하면 첫 페이지로
    const applySearch = () => { setSearch(keyword.trim()); setPage(0); };

    return (
        <>
            <div className={list.titleRow}>
                <h2 className={styles.pageTitle}>계약 금액 관리</h2>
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
                        <th>번호</th><th>건물 이름</th><th>방 번호</th><th>계약일</th><th>임차인</th><th>납부 상태</th>
                    </tr>
                </thead>
                <tbody>
                    {loading && <tr><td colSpan={6}>불러오는 중입니다...</td></tr>}
                    {!loading && pageRows.length === 0 && <tr><td colSpan={6}>계약이 없습니다.</td></tr>}
                    {!loading && pageRows.map((r, i) => (
                        // 줄을 누르면 계약금액상세로
                        <tr key={r.contractId} className={list.clickRow} onClick={() => navigate(`/admin/conAmount/${r.contractId}`)}>
                            <td>{page * PAGE_SIZE + i + 1}</td>
                            <td>{r.buildingName || '-'}</td>
                            <td>{r.roomNumber ? `${r.roomNumber}호` : '-'}</td>
                            <td>{shortDate(r.appliedAt)}</td>
                            <td>{r.tenantName || '-'}</td>
                            <td>{r.payText}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* 페이지 번호 (화면에는 1부터) */}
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

export default AdminConAmountList;