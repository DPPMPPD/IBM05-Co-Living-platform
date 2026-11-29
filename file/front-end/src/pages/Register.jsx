import React from 'react';
import Header from '../common/Header';
import Footer from '../common/Footer';
import Breadcrumb from '../common/Breadcrumb';
import Cta from '../components/Cta';
import LoginRegister from '../components/LoginRegister';
import PageTitle from '../common/PageTitle';

const Register = () => {
    return (
        <>
        <PageTitle title="씨티스케이프 - 회원가입" />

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
            <Breadcrumb
                pageTitle="회원가입"
                pageName="회원가입"
            />

            {/* Register Section */}
            <LoginRegister
                titleText="회원가입"
                firstNameCol="col-sm-6 col-xs-6"
                showFirstName={true}
                lastNameCol="col-sm-6 col-xs-6"
                showLastName={true}
                passwordCol="col-sm-6 col-xs-6"
                showConfirm={true}
                btnText="가입하기"
                showForgotRemember={false}
                showTermCondition={true}
                haveAccountText = "이미 계정이 있으신가요? "
                haveAccountLinkText = "로그인"
                haveAccountLink = "/login"
            />

            {/* Cta */}
            <Cta ctaClass=""/>

            {/* Footer */}
            <Footer/>

        </main>   
        </>
    );
};

export default Register;