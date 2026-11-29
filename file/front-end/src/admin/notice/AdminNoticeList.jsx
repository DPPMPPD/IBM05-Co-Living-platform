import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import noticeApi from "../../pages/notice/NoticeApi";
import styles from '../AdminLayout.module.css';
import Styles from './AdminNoticeList.module.css';
import housing from '../housing/AdminHousing.module.css';

const PAGE_SIZE = 13;

const AdminNoticeList = () => {

    const navigate = useNavigate();

    const [noticeList, setNoticeList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [page, setPage] = useState(1);

    const role = sessionStorage.getItem('role');

    // 공지사항 목록 조회
    const fetchList = async () => {

        try {

            setLoading(true);

            const response = await noticeApi.findAllForAdmin(role);

            setNoticeList(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error('공지사항 목록 조회 오류:', error);

            alert('공지사항 목록 조회에 실패했습니다.');

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchList();
    }, []);

    // 검색
    const filteredNoticeList = noticeList.filter(notice =>
        (notice.title ?? '')
            .toLowerCase()
            .includes(searchText.trim().toLowerCase())
    );

    // 페이지 나누기 (13개씩, 검색 결과 기준)
    const totalPages = Math.max(Math.ceil(filteredNoticeList.length / PAGE_SIZE), 1);
    const currentPage = Math.min(page, totalPages);     // 삭제로 페이지가 줄어도 빈 페이지가 안 되게
    const pageNotices = filteredNoticeList.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

    // 검색어 입력 (검색하면 1페이지로)
    const handleSearchChange = (e) => {
        setSearchText(e.target.value);
        setPage(1);
    };

    // 체크박스 선택
    const handleCheck = (id) => {

        setSelectedIds(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );

    };

    // 전체 선택 (지금 보이는 페이지 기준)
    const handleAllCheck = (checked) => {

        setSelectedIds(
            checked
                ? pageNotices.map(notice => notice.id ?? notice._id)
                : []
        );

    };

    // 선택 삭제
    const handleDeleteSelected = async () => {

        if (selectedIds.length === 0) {

            alert('삭제할 공지사항을 선택해주세요.');
            return;

        }

        if (!window.confirm('선택한 공지사항을 삭제하시겠습니까?')) {
            return;
        }

        try {

            for (const id of selectedIds) {
                await noticeApi.delete(id, role);
            }

            alert('삭제되었습니다.');

            setSelectedIds([]);

            await fetchList();

        } catch (error) {

            console.error('공지사항 삭제 오류:', error);

            alert('삭제에 실패했습니다.');

        }

    };

    return (
        <>
            <div className={Styles.titlewrap}>
                <div>
                    {/* 페이지 제목 */}
                    <h2 className={styles.pageTitle}>
                        공지사항
                    </h2>

                    <p className={styles.titleDes}>
                        공지사항을 관리할 수 있습니다.
                    </p>
                </div>

                {/* 검색 영역 (입력하면 바로 걸러짐) */}
                <div className={Styles.noticeSearch}>

                    <input
                        type="text"
                        value={searchText}
                        onChange={handleSearchChange}
                        placeholder="검색어를 입력하세요."
                    />

                    <button
                        type="button"
                        onClick={() => setPage(1)}
                    >
                        검색
                    </button>

                </div>
            </div>

            {/* 공지사항 표 */}
            <table className={Styles.noticeTable}>

                <thead>
                    <tr>

                        <th>
                            <input
                                type="checkbox"
                                checked={
                                    pageNotices.length > 0 &&
                                    pageNotices.every(notice =>
                                        selectedIds.includes(notice.id ?? notice._id)
                                    )
                                }
                                onChange={(e) =>
                                    handleAllCheck(e.target.checked)
                                }
                            />
                        </th>

                        <th>번호</th>
                        <th>제목</th>
                        <th>작성자</th>
                        <th>게시일시</th>
                        <th>조회수</th>

                    </tr>
                </thead>

                <tbody>

                    {loading ? (

                        <tr>
                            <td colSpan="6">
                                불러오는 중입니다.
                            </td>
                        </tr>

                    ) : pageNotices.length === 0 ? (

                        <tr>
                            <td colSpan="6">
                                검색 결과가 없습니다.
                            </td>
                        </tr>

                    ) : (

                        pageNotices.map((notice, index) => {

                            const id = notice.id ?? notice._id;

                            return (

                                <tr key={id ?? index}>

                                    {/* 체크박스 */}
                                    <td>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(id)}
                                            onChange={() => handleCheck(id)}
                                        />
                                    </td>

                                    {/* 번호 (페이지가 바뀌어도 이어짐) */}
                                    <td>
                                        {(currentPage - 1) * PAGE_SIZE + index + 1}
                                    </td>

                                    {/* 제목 */}
                                    <td
                                        className={Styles.subject}
                                        onClick={() =>
                                            navigate(`/admin/notice/${id}`)
                                        }
                                    >
                                        {notice.title}
                                    </td>

                                    {/* 작성자 */}
                                    <td>
                                        ADMIN
                                    </td>

                                    {/* 게시일시 */}
                                    <td>
                                        {notice.createdAt
                                            ? String(notice.createdAt)
                                                .slice(0, 19)
                                                .replace('T', ' ')
                                            : '-'}
                                    </td>

                                    {/* 조회수 */}
                                    <td>
                                        {notice.viewCount ?? 0}
                                    </td>

                                </tr>

                            );

                        })

                    )}

                </tbody>

            </table>

            {/* 페이지네이션: 항상 표시, 번호만 */}
            <div className={housing.pagination}>
                {pageNumbers.map(number => (
                    <button
                        type="button"
                        key={number}
                        className={number === currentPage ? housing.active : ''}
                        onClick={() => setPage(number)}
                    >
                        {number}
                    </button>
                ))}
            </div>

            {/* 하단 버튼 */}
            <div className={Styles.bottomArea}>

                <button
                    type="button"
                    className={Styles.writeBtn}
                    onClick={() =>
                        navigate('/admin/notice/write')
                    }
                >
                    글쓰기
                </button>

                <button
                    type="button"
                    className={Styles.deleteBtn}
                    onClick={handleDeleteSelected}
                >
                    선택 삭제
                </button>

            </div>
        </>
    );

};

export default AdminNoticeList;