import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../../common/Header';
import Footer from '../../common/Footer';
import Breadcrumb from '../../common/Breadcrumb';
import styles from './Register.module.css';

// 회원가입 페이지 (/register)
// 페이지 틀(Register) + 회원가입 폼(LoginRegister)을 한 파일에 모음
// 백엔드: POST /api/auth/signup  { email, password, name, phone, rrn, address }
//   성공 201 → { memberId, email, name, createdAt }  (토큰 없음 → 로그인 화면으로)
//   실패 409 → 이미 가입된 이메일 / 400 → "phone: 전화번호는 ..." 형태의 형식 오류

const Register = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: '',
        password: '',
        passwordConfirm: '',
        name: '',
        phone: '',
        rrn: '',
        address: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [agree, setAgree] = useState(false);          // 이용약관 동의
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        // 전화번호·생년월일은 숫자만 남김 (서버가 하이픈 없는 숫자만 받음)
        const onlyNumber = name === 'phone' || name === 'rrn';
        setForm(prev => ({ ...prev, [name]: onlyNumber ? value.replace(/\D/g, '') : value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // 서버에 보내기 전에 화면에서 먼저 확인
        if (form.password.length < 8 || form.password.length > 20) {
            setError('비밀번호는 8자 이상 20자 이내로 입력해 주세요.');
            return;
        }
        if (!agree) {
            setError('이용약관과 개인정보처리방침에 동의해 주세요.');
            return;
        }

        setSubmitting(true);
        try {
            const { passwordConfirm, ...body } = form;   // 확인용 칸은 서버로 보내지 않음
            await axios.post('/api/auth/signup', body);

            alert('회원가입이 완료되었습니다. 로그인해 주세요.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message ?? '회원가입에 실패했습니다.');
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
            <Breadcrumb pageTitle="회원가입" pageName="회원가입" />

            {/* 회원가입 폼 */}
            <section className={styles.joinCon}>
                <form className={styles.joinForm} onSubmit={handleSubmit}>
                    <h2 className={styles.joinTitle}>회원가입</h2>
                    <p className={styles.joinDes}>원활한 서비스 이용을 위해 가입해주세요.</p>
                    <div className={styles.inputwrap}>
                        <div className={styles.inputForm}>
                            <label htmlFor="email" className={styles.label}>이메일</label>
                            <input
                                type="email"
                                name="email"
                                className={styles.input}
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className={styles.inputForm}>
                            <label htmlFor="password" className={styles.label}>비밀번호</label>
                            <input
                                type="password"
                                placeholder="8자 이상 20자 이하"
                                name="password"
                                className={styles.input}
                                value={form.password}
                                onChange={handleChange}
                                minLength={8}
                                maxLength={20}
                                required
                            />
                            <span
                                className={styles.password}
                                onClick={() => setShowPassword(v => !v)}
                            ></span>  
                        </div>
                    </div>
                    <div className={styles.inputwrap}>
                        <div className={styles.inputForm}>
                            <label htmlFor="name" className={styles.label}>이름</label>
                            <input
                                type="text"
                                name="name"
                                id="name"
                                className={styles.input}
                                value={form.name}
                                onChange={handleChange}
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className={styles.inputForm}>
                            <label htmlFor="phone" className={styles.label}>전화번호</label>
                            <input
                                type="tel"
                                placeholder="숫자만 (예: 01012345678)"
                                name="phone"
                                id="phone"
                                className={styles.input}
                                value={form.phone}
                                onChange={handleChange}
                                maxLength={11}
                                required
                            />
                        </div>
                    </div>
                    <div className={styles.inputwrap}>
                        <div className={styles.inputForm}>
                            <label htmlFor="rrn" className={styles.label}>생년월일</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="6자리 (예: 990607)"
                                name="rrn"
                                id="rrn"
                                className={styles.input}
                                value={form.rrn}
                                onChange={handleChange}
                                maxLength={6}
                            />
                        </div>

                        <div className={styles.inputForm}>
                            <label htmlFor="address" className={styles.label}>주소</label>
                            <input
                                type="text"
                                placeholder="도로명 주소"
                                name="address"
                                id="address"
                                className={styles.input}
                                value={form.address}
                                onChange={handleChange}
                                maxLength={1000}
                            />
                        </div>
                    </div>

                    {/* 이용약관 동의 */}
                    <div className={styles.agree}>
                        <input
                            className={styles.checkbox}
                            type="checkbox"
                            id="agree"
                            checked={agree}
                            onChange={e => setAgree(e.target.checked)}
                        />
                        <label htmlFor="agree">라이선스 정보에 동의합니다.</label>
                    </div>

                    {/* 에러 메시지 */}
                    {error && (
                        <div>
                            <span className={styles.error}>{error}</span>
                        </div>
                    )}

                    <div className={styles.signup}>
                        <button type="submit" className={styles.joinbtn} disabled={submitting}>
                            {submitting ? '가입 중...' : '가입하기'}
                            <img src="../../assets/images/icons/signup.svg" alt="가입하기" />
                        </button>
                        <div className={styles.social}>
                            <button type="button" className={styles.kakaoBtn} onClick={() => alert('카카오 가입은 준비 중입니다.')}>
                                <img src="../../assets/images/icons/kakao.svg" alt="kakao" />
                                Kakao로 가입
                            </button>
                            <button type="button" className={styles.naverBtn} onClick={() => alert('네이버 가입은 준비 중입니다.')}>
                                <img src="../../assets/images/icons/naver.svg" alt="naver" />
                                Naver로 가입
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

export default Register;
