import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFormik } from "formik";
import * as yup from "yup";
import { ToastContainer, toast } from 'react-toastify';

import LoginRegisterThumb from '../../public/assets/images/thumbs/login-img.avif';

const LoginRegister = ({titleText, firstNameCol, showFirstName, lastNameCol, showLastName, passwordCol, showConfirm, btnText, showForgotRemember, showTermCondition, haveAccountText, haveAccountLink, haveAccountLinkText}) => {

    const [showPassword, setShowPassword] = useState(false);
    const handleShowPassword = () => {
        setShowPassword(!showPassword)
    }

    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const handleShowConfirmPassword = () => {
        setShowConfirmPassword(!showConfirmPassword)
    }

    // Navigate to Account Page
    const navigate = useNavigate(); 

    // **************************** Form Validation Start ************************ 
    const formik = useFormik({
        initialValues: {
          username: "",
          email: "",
          password: "",
          confirm: "",
          name: "",
          lastName: "",
        },
        // Validate by Yup
        validationSchema: yup.object({
            username: yup.string().min(3, "너무 짧습니다! 최소 3자 이상 입력해주세요").required(),
            email: yup.string().email("유효하지 않은 이메일입니다! 올바른 이메일을 입력해주세요").required(),
            password: yup
                .string()
                .min(5, '비밀번호는 최소 5자 이상이어야 합니다')
                .matches(/[0-9]/, '비밀번호에 숫자가 필요합니다')
                .matches(/[a-z]/, '비밀번호에 소문자가 필요합니다')
                .matches(/[A-Z]/, '비밀번호에 대문자가 필요합니다')
                .matches(/[^\w]/, '비밀번호에 특수문자가 필요합니다')
                .required('비밀번호를 입력해주세요'),
            confirm: yup
            .string()
            .oneOf([yup.ref('password'), null], "비밀번호 확인이 일치하지 않습니다")
            .required(),

            confirmPassword: yup.string().oneOf([yup.ref('password'), null], '비밀번호가 일치해야 합니다'),
            name: yup.string().min(3, "너무 짧습니다! 최소 3자 이상 입력해주세요").required("이름을 입력해주세요"),
            lastName: yup.string().min(3, "너무 짧습니다! 최소 3자 이상 입력해주세요").required("성을 입력해주세요"),
        }),
    
        onSubmit: (values, { resetForm }) => {
          
            // Taking Data From Input Field Start
            navigate('/account', { state: { userData: values } })
            // Taking Data From Input Field End
            
            resetForm({ values: "" });
            toast.success("성공적으로 가입되었습니다!", {
                theme: "colored",
            });
            console.log('You Logged in SUccessfully');
        },
    });

    // Render Errors Code Start
    const renderUsernameError = formik.touched.username && formik.errors.username && (
        <span className="text-danger">{formik.errors.username}</span>
    );
    const renderEmailError = formik.touched.email && formik.errors.email && (
        <span className="text-danger">{formik.errors.email}</span>
    );
    const renderPasswordError = formik.touched.password && formik.errors.password && (
        <span className="text-danger">{formik.errors.password}</span>
    );
    const renderConfirmPasswordError = formik.touched.confirm && formik.errors.confirm && (
        <span className="text-danger">{formik.errors.confirm}</span>
    );
    const renderNameError = formik.touched.name && formik.errors.name && (
        <span className="text-danger">{formik.errors.name}</span>
    );
    const renderLastNameError = formik.touched.lastName && formik.errors.lastName && (
        <span className="text-danger">{formik.errors.lastName}</span>
    );
    // Render Errors Code End
    // **************************** Form Validation End ************************ 
    
    return (
        <>
        <ToastContainer/>
            <section className="loginRegister padding-y-120">
                <div className="container container-two">
                    <div className="loginRegister-box card common-card">
                        <div className="card-body">
                            <div className="row gy-4">
                                <div className="col-lg-6">
                                    <div className="loginRegister-thumb rounded overflow-hidden me-lg-2 d-flex h-100">
                                        <img src={LoginRegisterThumb} alt=""/>
                                    </div>
                                </div>
                                <div className="col-lg-6">
                                    <div className="loginRegister-content">
                                        <form onSubmit={formik.handleSubmit} method="POST">
                                            <h3 className="loginRegister__title text-poppins">씨티스케이프 {titleText}</h3>
                                            <p className="loginRegister__desc mb-4 font-18">부동산 서비스를 이용하려면 가입해 주세요.</p>

                                            <div className="row gy-lg-4 gy-3">
                                                {
                                                    showFirstName && (
                                                        <div className={firstNameCol}>
                                                            <label htmlFor="name" className="form-label">이름</label>
                                                            <input
                                                                type="text"
                                                                placeholder="이름"
                                                                name='name'
                                                                id='name'
                                                                onChange={formik.handleChange}
                                                                onBlur={formik.handleBlur}
                                                                value={formik.values.name}
                                                                className={`common-input ${
                                                                    formik.touched.name && formik.errors.name ? "is-invalid" : ""
                                                                }`}
                                                            />
                                                            {renderNameError}
                                                        </div>
                                                    )
                                                }

                                                {
                                                    showLastName && (
                                                        <div className={lastNameCol}>
                                                            <label htmlFor="lastName" className="form-label">성</label>
                                                            <input
                                                                type="text"
                                                                placeholder="성"
                                                                name='lastName'
                                                                id='lastName'
                                                                onChange={formik.handleChange}
                                                                onBlur={formik.handleBlur}
                                                                value={formik.values.lastName}
                                                                className={`common-input ${
                                                                    formik.touched.lastName && formik.errors.lastName ? "is-invalid" : ""
                                                                }`}
                                                            />
                                                            {renderLastNameError}
                                                        </div>
                                                    )
                                                }
                                                <div className="col-sm-6 col-xs-6">
                                                    <label htmlFor="username" className="form-label">사용자 이름</label>
                                                    <input
                                                        type="text"
                                                        placeholder="사용자 이름"
                                                        name='username'
                                                        id='username'
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        value={formik.values.username}
                                                        className={`common-input ${
                                                            formik.touched.username && formik.errors.username ? "is-invalid" : ""
                                                        }`}
                                                    />
                                                    {renderUsernameError}
                                                </div>
                                                <div className="col-sm-6 col-xs-6">
                                                    <label htmlFor="Email" className="form-label">이메일</label>
                                                    <input
                                                        type="email"
                                                        placeholder="이메일"
                                                        name='email'
                                                        id='Email'
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        value={formik.values.email}
                                                        className={`common-input ${
                                                            formik.touched.email && formik.errors.email ? "is-invalid" : ""
                                                        }`}
                                                    />
                                                    {renderEmailError}
                                                </div>
                                                <div className={passwordCol}>
                                                    <label htmlFor="your-password" className="form-label">비밀번호</label>
                                                    <div className="position-relative">
                                                        <input
                                                            type={`${showPassword ? 'text': 'password'}`}
                                                            placeholder="비밀번호"
                                                            name='password'
                                                            id='your-password'
                                                            onChange={formik.handleChange}
                                                            onBlur={formik.handleBlur}
                                                            value={formik.values.password}
                                                            className={`common-input ${
                                                                formik.touched.password && formik.errors.password ? "is-invalid" : ""
                                                            }`}
                                                        />
                                                        <span className={`password-show-hide ${showPassword ? 'fas fa-eye ': 'fas fa-eye-slash'} `} onClick={()=>handleShowPassword()}> </span>
                                                    </div>
                                                    {renderPasswordError}
                                                </div>
                                                {
                                                    showConfirm && (
                                                        <div className="col-sm-6 col-xs-6">
                                                            <label htmlFor="confirm" className="form-label">비밀번호 확인</label>
                                                            <div className="position-relative">
                                                                <input
                                                                    type={`${showConfirmPassword ? 'text': 'password'}`}
                                                                    placeholder="비밀번호 확인"
                                                                    name='confirm'
                                                                    id='confirm'
                                                                    onChange={formik.handleChange}
                                                                    onBlur={formik.handleBlur}
                                                                    value={formik.values.confirm}
                                                                    className={`common-input ${
                                                                        formik.touched.confirm && formik.errors.confirm ? "is-invalid" : ""
                                                                    }`}
                                                                />
                                                                <span className={`password-show-hide ${showConfirmPassword ? 'fas fa-eye ': 'fas fa-eye-slash'} `} onClick={()=>handleShowConfirmPassword()}> </span>
                                                            </div>
                                                            { renderConfirmPasswordError }
                                                        </div>
                                                    )
                                                }
                                                
                                                {
                                                    showForgotRemember && (
                                                            <div className="col-12">
                                                            <div className="form-group py-2 flx-between">
                                                                <div className="common-check mb-0">
                                                                    <input className="form-check-input" type="checkbox" value="" id="remember"/>
                                                                    <label className="form-check-label" htmlFor="remember">로그인 상태 유지 </label>
                                                                </div>
                                                                <Link to="#" className="forgot-password text-decoration-underline text-main text-poppins font-14">비밀번호 찾기</Link>
                                                            </div>
                                                        </div>
                                                    )
                                                }

                                            {
                                                showTermCondition && (
                                                    <div className="col-12 py-2">
                                                        <div className="common-check">
                                                            <input className="form-check-input" type="checkbox" value="" id="remember"/>
                                                            <div className="form-check-label">
                                                                <label className="" htmlFor="remember"> 라이선스 정보에 동의합니다,</label>
                                                                <a href="#" className="text-decoration-underline text-main">이용약관</a>
                                                                <label className="" htmlFor="remember"> , 개인정보처리방침 </label>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            }

                                                <div className="col-12">
                                                    <button type="submit" className="btn btn-main w-100">
                                                        {btnText} 
                                                        <span className="icon-right"> <i className="far fa-paper-plane"></i> </span> 
                                                    </button>
                                                </div>

                                                <div className="col-sm-12 mb-0">
                                                    <div className="have-account text-center">
                                                        <p className="text">{haveAccountText} 
                                                            <Link to={haveAccountLink} className="link text-main text-decoration-underline font-14 text-poppins">{haveAccountLinkText}</Link>
                                                        </p>
                                                    </div>
                                                </div>

                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>   
        </>
    );
};

export default LoginRegister;