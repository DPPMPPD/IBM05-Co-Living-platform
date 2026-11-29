import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import housing from './AdminHousing.module.css';
import styles from '../AdminLayout.module.css';
import { REGIONS } from '../../constants/region';

// 매물 관리 탭 메뉴
// 탭을 추가·변경하려면 TABS 배열만 고치고, App.jsx에 같은 path로 라우트를 추가하면 됨
// api: 이 탭의 관리자 API 주소 (삭제할 때 사용)
export const TABS = [
    { path: '/admin/housing/buildings', text: '건물', api: '/api/housing/admin/buildings' },
    { path: '/admin/housing/rooms',     text: '방',   api: '/api/housing/admin/rooms' },
];

const AdminHousing = () => {

    const location = useLocation();
    const navigate = useNavigate();
    const savedScroll = useRef(null);      // 탭 누를 때의 스크롤 위치

    const currentTab = TABS.find(tab => tab.path === location.pathname);
    
    const [keyword, setKeyword] = useState('');                         // 검색창 입력값
    const [search, setSearch] = useState({ region: '', keyword: '' });  // 실제 검색 조건 (검색 버튼 누를 때만 바뀜)
    const [selectedIds, setSelectedIds] = useState([]);                 // 목록에서 체크한 ID
    const [reloadKey, setReloadKey] = useState(0);                      // 바뀌면 목록 다시 조회

    // 주소(탭)가 바뀐 뒤 저장해 둔 위치로 이동
    useEffect(() => {
        if (savedScroll.current === null) return;     // 처음 들어왔을 땐 그대로
        const y = savedScroll.current;
        // ScrollToTop이 맨 위로 올린 다음에 실행되도록 한 박자 늦게
        const timer = setTimeout(() => window.scrollTo(0, y), 0);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    // 탭이 바뀌면 체크 해제
    useEffect(() => {
        setSelectedIds([]);
    }, [location.pathname]);

    // 검색: 입력한 단어 중 지역 목록에 있는 단어는 region, 나머지는 건물명(keyword)
    // 예) "서울특별시"        → region만
    //     "금화빌딩"          → keyword만
    //     "서울특별시 금화"   → 둘 다

    const handleSearch = (e) => {
        e.preventDefault();
        const words = keyword.trim().split(/\s+/).filter(Boolean);
        const region = words.find(word => REGIONS.includes(word)) ?? '';
        const name = words.filter(word => word !== region).join(' ');
        setSearch({ region, keyword: name });
    };

    // 등록 페이지로 이동 (예: /admin/housing/buildings/new) - 페이지는 나중에 만들기
    const handleCreate = () => {
        if (!currentTab) return;
        navigate(`${currentTab.path}/new`);
    };

    // 선택 삭제
    const handleDelete = async () => {
        if (!currentTab) return;
        if (selectedIds.length === 0) {
            alert(`삭제할 ${currentTab.text}을(를) 선택해 주세요.`);
            return;
        }
        if (!window.confirm(`선택한 ${selectedIds.length}개를 삭제할까요?`)) return;

        try {
            // DELETE는 body를 data로 보냄
            await axios.delete(currentTab.api, { data: selectedIds });
            alert('삭제되었습니다.');
            setSelectedIds([]);
            setReloadKey(key => key + 1);      // 목록 다시 조회
        } catch (e) {
            // 계약 중인 방이 있으면 서버가 보낸 메시지 표시
            alert(e.response?.data?.message ?? '삭제에 실패했습니다.');
        }
    };

    return (
        <>
            <div className={housing.titlewrap}>
                <div>
                    <h2 className={styles.pageTitle}>{currentTab?.text} 매물 관리</h2>
                    <p className={styles.titleDes}>건물, 방 목록을 관리합니다.</p>
                </div>
                <form onSubmit={handleSearch}>
                    <input
                        type="search"
                        placeholder="지역명 또는 건물명"
                        value={keyword}
                        onChange={e => setKeyword(e.target.value)}
                    />
                    <button type="submit">검색</button>
                </form>
            </div>
            <div className={housing.tabLink}>
                <ul className={housing.tabs}>
                    {TABS.map(tab => (
                        <li key={tab.path}>
                            <NavLink
                                to={tab.path}
                                end
                                onClick={() => { savedScroll.current = window.scrollY; }}   // ← 위치 저장
                                className={({ isActive }) => isActive ? `${housing.navLink} ${housing.active}` : housing.navLink}
                            >
                                {tab.text}
                            </NavLink>
                        </li>
                    ))}
                </ul>
                <div>
                    <button type="button" onClick={handleCreate}>등록</button>
                    <button type="button" onClick={handleDelete}>삭제</button>
                </div>
            </div>

            {/* 탭 내용 (건물 목록 / 방 목록) - 검색 조건, 선택 ID를 같이 넘김 */}
            <Outlet context={{ search, reloadKey, selectedIds, setSelectedIds }} />
        </>
    );
};

export default AdminHousing;