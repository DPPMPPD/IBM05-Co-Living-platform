import React, { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styles from './Mypage.module.css';

// 마이페이지 왼쪽 탭 메뉴
// 메뉴를 추가·변경하려면 MENUS 배열만 고치고, App.jsx에 같은 path로 라우트를 추가하면 됨
export const MENUS = [
    { path: '/mypage',            text: '내 계정'},
    { path: '/mypage/properties', text: '계약 상태 조회'},
    { path: '/mypage/payment',    text: '입금 대기 현황'},
    { path: '/mypage/contract',    text: '계약 정보 조회'},
    { path: '/mypage/total-amount', text: '청구 내역 조회'},
    { path: '/mypage/billlist', text: '결제 내역 조회'},
];

const MyPageTab = () => {

    const location = useLocation();
    const savedScroll = useRef(null);      // 탭 누를 때의 스크롤 위치

    // 주소(탭)가 바뀐 뒤 저장해 둔 위치로 이동
    useEffect(() => {
        if (savedScroll.current === null) return;     // 처음 들어왔을 땐 그대로
        const y = savedScroll.current;
        // ScrollToTop이 맨 위로 올린 다음에 실행되도록 한 박자 늦게
        const timer = setTimeout(() => window.scrollTo(0, y), 0);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    return (
        <div className={styles.sidebar}>
            <p className={styles.pageTitle}>마이페이지</p>
            <ul>
                {MENUS.map(menu => (
                    <li key={menu.path}>
                        <NavLink
                            to={menu.path}
                            end
                            onClick={() => { savedScroll.current = window.scrollY; }}   // ← 위치 저장
                            className={({ isActive }) => isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}
                        >
                            {menu.text}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default MyPageTab;