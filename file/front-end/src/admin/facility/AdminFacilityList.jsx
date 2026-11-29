import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import layout from '../AdminLayout.module.css';
import styles from './AdminFacility.module.css';
import { fetchAllFacilities, deleteFacility } from './facilityAdminApi';

const PAGE_SIZE = 10;
const fmtDateTime = (v) => (v ? String(v).slice(0, 19).replace('T', ' ') : '-');

export default function AdminFacilityList() {
    const navigate = useNavigate();
    const [facilities, setFacilities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [keywordInput, setKeywordInput] = useState('');   // 입력 중인 검색어
    const [keyword, setKeyword] = useState('');             // 검색 버튼을 눌러 적용된 검색어
    const [page, setPage] = useState(1);
    const [selectedIds, setSelectedIds] = useState([]);

    const load = async () => {
        setLoading(true);
        try {
            setFacilities(await fetchAllFacilities());
        } catch (e) {
            alert(e.response?.data?.message ?? '공용 시설 목록을 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    // 검색: 이름 / 지역 / 주소에 검색어가 들어 있으면 통과
    const filtered = useMemo(() => {
        const k = keyword.trim().toLowerCase();
        if (!k) return facilities;
        return facilities.filter((f) =>
            [f.name, f.region, f.address].some((v) => (v ?? '').toLowerCase().includes(k))
        );
    }, [facilities, keyword]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const applySearch = () => { setKeyword(keywordInput); setPage(1); };

    // 체크박스: 현재 페이지 기준 전체 선택 / 하나씩 선택
    const allChecked = pageItems.length > 0 && pageItems.every((f) => selectedIds.includes(f.id));
    const toggleAll = (checked) => setSelectedIds(checked ? pageItems.map((f) => f.id) : []);
    const toggleOne = (id, checked) =>
        setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));

    const handleDelete = async () => {
        if (selectedIds.length === 0) {
            alert('삭제할 시설을 선택해 주세요.');
            return;
        }
        if (!window.confirm(`선택한 ${selectedIds.length}개 시설을 삭제하시겠습니까?`)) return;

        const results = await Promise.allSettled(selectedIds.map((id) => deleteFacility(id)));
        const failed = results.filter((r) => r.status === 'rejected').length;
        alert(failed === 0 ? '삭제되었습니다.' : `${failed}개 시설을 삭제하지 못했습니다.`);
        setSelectedIds([]);
        load();
    };

    return (
        <>
            <div className={styles.topbar}>
                <div className={styles.titleBox}>
                    <div className={layout.pageTitle}>공용 시설 관리</div>
                    <div className={layout.titleDes}>건물, 방, 공용 시설 목록을 관리합니다.</div>
                </div>

                <div className={styles.tools}>
                    <input
                        type="text"
                        value={keywordInput}
                        placeholder="검색어를 입력하세요."
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applySearch()}
                    />
                    <button type="button" className={styles.btn} onClick={applySearch}>검색</button>
                    <button type="button" className={styles.btn} onClick={() => navigate('/admin/facilities/new')}>등록</button>
                    <button type="button" className={styles.btn} onClick={handleDelete}>삭제</button>
                </div>
            </div>

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th style={{ width: 50 }}>
                            <input type="checkbox" checked={allChecked} onChange={(e) => toggleAll(e.target.checked)} />
                        </th>
                        <th style={{ width: 60 }}>번호</th>
                        <th>게시 날짜 시간</th>
                        <th>지역명</th>
                        <th>이름</th>
                        <th>상세 주소</th>
                        <th>운영 시작 시간</th>
                        <th>운영 종료 시간</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr><td colSpan={8} className={styles.empty}>불러오는 중입니다.</td></tr>
                    ) : pageItems.length === 0 ? (
                        <tr><td colSpan={8} className={styles.empty}>등록된 공용 시설이 없습니다.</td></tr>
                    ) : (
                        pageItems.map((f, i) => (
                            <tr key={f.id}>
                                <td>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(f.id)}
                                        onChange={(e) => toggleOne(f.id, e.target.checked)}
                                    />
                                </td>
                                <td>{(page - 1) * PAGE_SIZE + i + 1}</td>
                                <td>{fmtDateTime(f.createdAt)}</td>
                                <td>{f.region ?? '-'}</td>
                                <td className={styles.link} onClick={() => navigate(`/admin/facilities/${f.id}`)}>
                                    {f.name}
                                </td>
                                <td>{f.address ?? '-'}</td>
                                <td>{f.operatingStartTime}</td>
                                <td>{f.operatingEndTime}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            <div className={styles.pager}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button key={n} type="button" className={n === page ? styles.on : ''} onClick={() => setPage(n)}>
                        {n}
                    </button>
                ))}
            </div>
        </>
    );
}
