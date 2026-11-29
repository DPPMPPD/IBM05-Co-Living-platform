import React, { useEffect, useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import axios from 'axios';
import styles from './AdminRoomList.module.css';
import housing from './AdminHousing.module.css';

const STATUS_LABEL = { VACANT: '공실', CONTRACTED: '계약 중' };

// 금액 표시 (예: 500000 → 500,000원)
const won = (n) => (n == null ? '-' : `${Number(n).toLocaleString()}원`);

const ellipsis = (text, max = 10) => {
    if (!text) return '-';
    return text.length > max ? `${text.slice(0, max)}...` : text;
};

const AdminRoomList = () => {

    // AdminHousing에서 받은 값: 검색 조건, 다시 조회 신호, 체크한 ID
    const { search, reloadKey, selectedIds, setSelectedIds } = useOutletContext();
    const navigate = useNavigate();
    const [rooms, setRooms] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    // 검색 조건이 바뀌면 1페이지부터
    useEffect(() => {
        setPage(1);
    }, [search]);

    // 관리자 방 목록 조회 (페이지, 검색 조건, 삭제 후 다시 조회)
    useEffect(() => {
        axios.get('/api/housing/admin/rooms', {
            params: {
                page,
                region: search.region || null,      // 빈 값은 보내지 않음
                keyword: search.keyword || null,    // 건물명 검색
            },
        })
            .then(({ data }) => {
                setRooms(data.content);       // PageResponse의 목록
                setTotalPages(data.totalPages);
            })
            .catch(e => alert(e.response?.data?.message ?? '방 목록을 불러오지 못했습니다.'));
    }, [page, search, reloadKey]);

    // 체크박스: 전체 선택 / 하나씩 선택
    const allChecked = rooms.length > 0 && rooms.every(r => selectedIds.includes(r.roomId));

    const toggleAll = (checked) => {
        setSelectedIds(checked ? rooms.map(r => r.roomId) : []);
    };

    const toggleOne = (id, checked) => {
        setSelectedIds(prev => checked ? [...prev, id] : prev.filter(x => x !== id));
    };

    const changeStatus = async (roomId, status) => {
        try {
            await axios.patch(`/api/housing/admin/rooms/${roomId}/status`, null, { params: { status } });
            // 화면의 상태만 바로 바꿈 (목록을 다시 불러오지 않음)
            setRooms(prev => prev.map(r => r.roomId === roomId ? { ...r, roomStatus: status } : r));
        } catch (e) {
            alert(e.response?.data?.message ?? '상태 변경에 실패했습니다.');
        }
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
                        <th>건물 이름</th>
                        <th>방번호</th>
                        <th>주소</th>
                        <th>보증금</th>
                        <th>월세</th>
                        <th>관리비</th>
                        <th>방 상태</th>
                    </tr>
                </thead>

                <tbody>
                    {rooms.length === 0 ? (
                        <tr>
                            <td colSpan={10}>등록된 방이 없습니다.</td>
                        </tr>
                    ) : (
                        rooms.map(room => (
                            <tr
                            key={room.roomId}
                            className={styles.clickRow}
                            onClick={() => navigate(`/admin/housing/rooms/${room.roomId}`)}   // 상세로 이동 (페이지는 나중에)
                        >
                            {/* 체크박스: 눌러도 상세로 이동하지 않게 */}
                                <td onClick={e => e.stopPropagation()}>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(room.roomId)}
                                        onChange={e => toggleOne(room.roomId, e.target.checked)}
                                    />
                                </td>
                                <td>{room.roomId}</td>
                                <td>{room.createdAt?.replace('T', ' ').slice(0, 19)}</td>
                                <td>{room.buildingName}</td>
                                <td>{room.roomNumber}호</td>
                                <td title={room.address}>{ellipsis(room.address, 15)}</td>
                                <td>{won(room.deposit)}</td>
                                <td>{won(room.monthlyRent)}</td>
                                <td>{won(room.managementFee)}</td>
                                {/* 상태 select: 눌러도 상세로 이동하지 않게 */}
                                <td onClick={e => e.stopPropagation()}>
                                    <select
                                        value={room.roomStatus}
                                        onChange={e => changeStatus(room.roomId, e.target.value)}
                                    >
                                        {Object.entries(STATUS_LABEL).map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                </td>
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

export default AdminRoomList;