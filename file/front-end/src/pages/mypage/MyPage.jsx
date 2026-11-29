import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../../common/Header';
import Footer from '../../common/Footer';
import Breadcrumb from '../../common/Breadcrumb';
import MyPageTab, { MENUS } from './MyPageTab';
import styles from './Mypage.module.css';
import PageTitle from '../../common/PageTitle';

// 마이페이지 틀: 왼쪽 탭(MyPageTab) + 오른쪽 본문(<Outlet/> 자리에 주소에 맞는 파일이 들어옴)
const MyPage = () => {
    const location = useLocation();

    // 지금 주소에 맞는 메뉴 이름을 BreadCrumb 제목으로 사용
    const current = MENUS.find(menu => menu.path === location.pathname);
    const pageTitle = current ? current.text : '내 계정';

    return (
        <main className="body-bg">

            {/* Header */}
            <Header
                headerClass="dark-header has-border"
                logoBlack={false}
                logoWhite={true}
                headerMenusClass="mx-auto"
                btnClass="btn btn-outline-main btn-outline-main-dark d-lg-block d-none"
                btnLink="/add-new-listing"
                btnText="매물 등록"
                spanClass="icon-right text-gradient"
                showHeaderBtn={true}
                showOffCanvasBtn={false}
                offCanvasBtnClass=""
                showContactNumber={false}
            />
    
            {/* BreadCrumb */}
            <Breadcrumb pageTitle={pageTitle} pageName={pageTitle} />

            <PageTitle title="Trustay - 마이페이지" />
            <section className={styles.mypage}>
                <MyPageTab />
                <Outlet />
            </section>

            {/* Footer */}
            <Footer />
        </main>
    );
};

export default MyPage;
