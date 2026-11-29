import React from 'react';
import Header from './../common/Header';
import Banner from '../components/Banner';
import Footer from './../common/Footer';
import MobileMenu from '../common/MobileMenu';
import OffCanvas from '../common/OffCanvas';
import PageTitle from '../common/PageTitle';
import RegionTabs from './RegionTabs';

const HomeOne = () => {
    return (
        <>
         <PageTitle title="TRUSTAY - 믿을 수 있는 임대" />
            <OffCanvas/>
            <MobileMenu/>
            
            <main className="body-bg">

               

                {/* Header */}
                <Header 
                    headerClass="" 
                    logoBlack={true}
                    logoWhite={false}
                    headerMenusClass=""
                    btnClass="btn btn-outline-light d-lg-block d-none"
                    btnLink="/property"
                    btnText="매물 등록"
                    spanClass="icon-right text-gradient" 
                    showHeaderBtn={true}
                    showOffCanvasBtn={true}
                    offCanvasBtnClass=""
                    showContactNumber={false}
                />

                {/* Banner */}
                <Banner/>

                <RegionTabs />
                
                {/* main content 추가하면 다시 활성화 */}
                <Footer/>
                
            </main>
        </>
    );
};

export default HomeOne;