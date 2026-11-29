import React from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import Header from "../common/Header";
import Footer from "../common/Footer";
import styles from "./AdminLayout.module.css";
import { AdminMenu } from "./AdminMenu";
import PageTitle from '../common/PageTitle';

const AdminLayout = () => {

    // 관리자가 아니면 메인으로 (화면용 확인, 실제 권한 검사는 백엔드에서 함)
    if (sessionStorage.getItem('role') !== 'ADMIN') {
        return <Navigate to="/admin/member" replace />;
    }

    return (
        <>
            <Header />
            <PageTitle title="Trustay - 관리자" />
            <div className={styles.wrap}>
                <aside className={styles.sidebar}>
                    <h1>ADMIN</h1>
                    <ul>
                        {AdminMenu.map(group => (
                            <div key={group.title} className={styles.group}>
                                <p className={styles.title}>{group.title}</p>

                                <ul>
                                    {group.items.map(menu => (
                                        <li key={menu.path}>
                                            <NavLink
                                                to={menu.path}
                                                className={({ isActive }) =>
                                                    isActive? `${styles.menu} ${styles.active}`: styles.menu}>
                                                {menu.label}
                                            </NavLink>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </ul>
                </aside>

                {/* 메뉴를 누르면 여기에 해당 페이지가 들어옴 */}
                <div className={styles.content}>
                    <Outlet />
                </div>
            </div>

            <Footer />
        </>
    );
};

export default AdminLayout;