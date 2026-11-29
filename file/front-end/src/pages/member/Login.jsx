import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../../common/Header';
import Footer from '../../common/Footer';
import Breadcrumb from '../../common/Breadcrumb';
import styles from './Login.module.css';   // 회원가입과 같은 디자인 사용

// 로그인 페이지 (/login)
// 백엔드: POST /api/auth/login  { email, password }
//   성공 200 → { accessToken, tokenType, expiresIn, memberId, email, name, role } + refreshToken 쿠키
//   실패 401 → { code: "LOGIN_FAILED", message }

const Login = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (form.password.length < 8 || form.password.length > 20) {
            setError('비밀번호는 8자 이상 20자 이내로 입력해 주세요.');
            return;
        }

        setSubmitting(true);
        try {
            // withCredentials: refreshToken 쿠키를 저장하기 위해 필요
            const { data } = await axios.post('/api/auth/login', form, { withCredentials: true });

            // 헤더 메뉴·관리자 화면에서 쓰는 값 저장
            sessionStorage.setItem('accessToken', data.accessToken);
sessionStorage.setItem('email', data.email);
sessionStorage.setItem('name', data.name);
sessionStorage.setItem('role', data.role);
window.dispatchEvent(new Event('auth-change'));

            navigate('/');   // 홈으로
        } catch (err) {
            setError(err.response?.data?.message ?? '로그인에 실패했습니다.');
        } finally {
            setSubmitting(false);
        }
    };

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
            <Breadcrumb pageTitle="로그인" pageName="로그인" />

            {/* 로그인 폼 */}
            <section className={styles.logCon}>
                <form className={styles.logForm} onSubmit={handleSubmit}>
                    <h2 className={styles.logTitle}>로그인</h2>

                    <div className={styles.inputForm}>
                        <label htmlFor="email" className={styles.label}>이메일</label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            placeholder='이메일'
                            className={styles.input}
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className={styles.inputForm}>
                        <label htmlFor="password" className={styles.label}>비밀번호</label>
                        <input
                            type='password'
                            placeholder="8자 이상 20자 이하"
                            name="password"
                            id="password"
                            className={styles.input}
                            value={form.password}
                            onChange={handleChange}
                            minLength={8}
                            maxLength={20}
                            required
                        />
                    </div>
                   

                    {/* 에러 메시지 */}
                    {error && (
                        <p className={styles.error}>{error}</p>
                    )}

                    <div className={styles.login}>
                        <button type="submit" className={styles.logbtn} disabled={submitting}>
                            {submitting ? '로그인 중...' : '로그인'}
                        </button>
                        <div className={styles.social}>
                            <button type="button" className={styles.kakaoBtn} onClick={() => alert('카카오 로그인은 준비 중입니다.')}>
                                <img src="/assets/images/icons/kakao.svg" alt="" />
                                Kakao로 로그인
                            </button>
                            <button type="button" className={styles.naverBtn} onClick={() => alert('네이버 로그인은 준비 중입니다.')}>
                                <img src="/assets/images/icons/naver.svg" alt="" />
                                Naver로 로그인
                            </button>
                        </div>
                    </div>
                </form>
            </section>

            {/* Footer */}
            <Footer />
        </main>
    );
};

export default Login;