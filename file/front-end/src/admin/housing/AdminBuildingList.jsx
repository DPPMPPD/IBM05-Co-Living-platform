import React, { useEffect, useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import axios from 'axios';
import styles from './AdminBuildingList.module.css';
import housing from './AdminHousing.module.css';

const ellipsis = (text, max = 10) => {
    if (!text) return '-';
    return text.length > max ? `${text.slice(0, max)}...` : text;
};

const AdminBuildingList = () => {

    // AdminHousing에서 받은 값: 검색 조건, 다시 조회 신호, 체크한 ID
    const { search, reloadKey, selectedIds, setSelectedIds } = useOutletContext();
    const navigate = useNavigate();
    const [buildings, setBuildings] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    // 검색 조건이 바뀌면 1페이지부터
    useEffect(() => {
        setPage(1);
    }, [search]);

    // 관리자 건물 목록 조회 (페이지, 검색 조건, 삭제 후 다시 조회)
    useEffect(() => {
        axios.get('/api/housing/admin/buildings', {
            params: {
                page,
                region: search.region || null,      // 빈 값은 보내지 않음
                keyword: search.keyword || null,
            },
        })
            .then(({ data }) => {
                setBuildings(data.content);       // PageResponse의 목록
                setTotalPages(data.totalPages);
            })
            .catch(e => alert(e.response?.data?.message ?? '건물 목록을 불러오지 못했습니다.'));
    }, [page, search, reloadKey]);

    // 체크박스: 전체 선택 / 하나씩 선택
    const allChecked = buildings.length > 0 && buildings.every(b => selectedIds.includes(b.buildingId));

    const toggleAll = (checked) => {
        setSelectedIds(checked ? buildings.map(b => b.buildingId) : []);
    };

    const toggleOne = (id, checked) => {
        setSelectedIds(prev => checked ? [...prev, id] : prev.filter(x => x !== id));
    };

    // 페이지 번호 목록 [1, 2, 3, ...]
    const pageNumbers = Array.from({ length: Math.max(totalPages, 1) }, (_, i) => i + 1);

    return (
        <div className={styles.listwrap}>
            <table className={styles.b_table}>
                <thead>
                    <tr>
                        <th>
                            <input type="checkbox" checked={allChecked} onChange={e => toggleAll(e.target.checked)} />
                        </th>
                        <th>번호</th>
                        <th>게시 날짜 시간</th>
                        <th>지역</th>
                        <th>이름</th>
                        <th>상세 주소</th>
                        <th>준공일</th>
                        <th>전체 방</th>
                        <th>공실</th>
                    </tr>
                </thead>

                <tbody>
                    {buildings.length === 0 ? (
                        <tr>
                            <td colSpan={9}>등록된 건물이 없습니다.</td>
                        </tr>
                    ) : (
                        buildings.map(building => (
                            <tr
                                key={building.buildingId}
                                className={styles.clickRow}
                                onClick={() => navigate(`/admin/housing/buildings/${building.buildingId}`)}   // 상세로 이동 (페이지는 나중에)
                            >
                                <td onClick={e => e.stopPropagation()}>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(building.buildingId)}
                                        onChange={e => toggleOne(building.buildingId, e.target.checked)}
                                    />
                                </td>
                                <td>{building.buildingId}</td>
                                <td>{building.createdAt?.replace('T', ' ').slice(0, 19)}</td>
                                <td>{building.region}</td>
                                <td>{building.buildingName}</td>
                                <td>{building.address}</td>
                                <td>{building.buildDate}</td>
                                <td>{building.totalRooms}</td>
                                <td>{building.vacantCount}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* 페이지네이션: 항상 표시, 번호만 */}
            <div className={housing.pagination}>
                {pageNumbers.map(number => (
                    <button
                        type="button"
                        key={number}
                        className={number === page ? housing.active : ''}
                        onClick={() => setPage(number)}
                    >
                        {number}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default AdminBuildingList;