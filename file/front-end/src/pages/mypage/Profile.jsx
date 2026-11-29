import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import stlyes from './Mypage.module.css';
import profile from './Profile.module.css';

import axios from 'axios';

const Profile = () => {

    const navigate = useNavigate();
    const [member, setMember] = useState(null);
    const [form, setForm] = useState({ name: '', phone: '', address: '' });   // 수정할 값

    const [pw, setPw] = useState({ password: '', newPassword: '' });

    const handlePwChange = (e) => {
        const { name, value } = e.target;
        setPw(prev => ({ ...prev, [name]: value }));
    };

    // 이름·전화번호·주소 입력
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    // 조회한 값으로 화면 채우기
    const fillForm = (data) => {
        setMember(data);
        setForm({ name: data.name ?? '', phone: data.phone ?? '', address: data.address ?? '' });
    };

    // 로그아웃 상태로 만들기 (비밀번호 변경·탈퇴 후)
    const clearLogin = () => {
        sessionStorage.clear();
        window.dispatchEvent(new Event('auth-change'));
    };

    // 내 정보 조회
    useEffect(() => {
        axios.get('/api/members/me')
            .then(({ data }) => fillForm(data))
            .catch(e => alert(e.response?.data?.message ?? '회원 정보를 불러오지 못했습니다.'));
    }, []);

    // 수정하기: 정보 저장 + (비밀번호를 입력했으면) 비밀번호 변경
    const handleUpdate = async () => {
        if (!form.name.trim()) {
            alert('이름을 입력해 주세요.');
            return;
        }
        if (!/^01[0-9]\d{7,8}$/.test(form.phone)) {
            alert('전화번호는 하이픈(-) 없이 숫자만 입력해 주세요.');
            return;
        }

        // 비밀번호 칸: 둘 다 비었으면 변경 안 함, 하나만 채웠으면 막음
        const changePw = pw.password || pw.newPassword;
        if (changePw) {
            if (!pw.password || !pw.newPassword) {
                alert('현재 비밀번호와 새 비밀번호를 모두 입력해 주세요.');
                return;
            }
            if (pw.newPassword.length < 8 || pw.newPassword.length > 20) {
                alert('새 비밀번호는 8~20자로 입력해 주세요.');
                return;
            }
        }

        try {
            // 1. 정보 저장
            const { data } = await axios.patch('/api/members/me', {
                name: form.name.trim(),
                phone: form.phone,
                address: form.address.trim(),
            });
            fillForm(data);
            sessionStorage.setItem('name', data.name);              // 헤더 이름도 갱신
            window.dispatchEvent(new Event('auth-change'));

            // 2. 비밀번호 변경 (성공하면 서버가 로그아웃 처리 → 다시 로그인)
            if (changePw) {
                await axios.patch('/api/auth/password', {
                    currentPassword: pw.password,
                    newPassword: pw.newPassword,
                });
                alert('비밀번호가 변경되었습니다. 다시 로그인해 주세요.');
                clearLogin();
                navigate('/login');
                return;
            }

            alert('수정되었습니다.');
        } catch (e) {
            alert(e.response?.data?.message ?? '수정에 실패했습니다.');
        }
    };

    // 회원탈퇴: "현재 비밀번호" 칸의 값으로 확인
    const handleWithdraw = async () => {
        if (!pw.password) {
            alert('탈퇴하려면 현재 비밀번호를 입력해 주세요.');
            return;
        }
        if (!window.confirm('정말 탈퇴하시겠습니까? 탈퇴 후에는 되돌릴 수 없습니다.')) {
            return;
        }

        try {
            await axios.post('/api/auth/withdraw', { password: pw.password });
            alert('탈퇴가 완료되었습니다.');
            clearLogin();
            navigate('/');
        } catch (e) {
            // 비밀번호 틀림, 입주 중 등 서버 메시지 표시
            alert(e.response?.data?.message ?? '탈퇴에 실패했습니다.');
        }
    };

    if (!member) return <p>불러오는 중...</p>;
    
    return (
        <>
            <div className={`${stlyes.pagecon} ${profile.profilecon}`}>
                <form action="#">
                    <div className={profile.inputwrap}>
                        <div>
                            <label htmlFor='email'>이메일</label>
                            <input type="email" name="email" id="email" defaultValue={member.email} readOnly></input>
                        </div>
                        <div>
                            <label htmlFor="phone">전화번호</label>
                            <input type="number" name="phone" id="phone" value={form.phone} onChange={handleChange} placeholder="숫자만 입력"></input>
                        </div>
                    </div>
                    <div className={profile.inputwrap}>
                        <div>
                            <label htmlFor='name'>이름</label>
                            <input type="text" name="name" id="name" value={form.name} onChange={handleChange}></input>
                        </div>
                        <div>
                            <label htmlFor="address">주소</label>
                            <input type="text" name="address" id="address" value={form.address} onChange={handleChange}></input>
                        </div>
                    </div>
                    <div className={profile.inputwrap}>
                        <div>
                            <label htmlFor="password">현재 비밀번호</label>
                            <input type="password" id="password" name="password"
                                value={pw.password} onChange={handlePwChange} placeholder="현재 비밀번호" />
                        </div>
                        <div>
                            <label htmlFor="newPassword">새 비밀번호</label>
                            <input type="password" id="newPassword" name="newPassword"
                                value={pw.newPassword} onChange={handlePwChange} placeholder="새 비밀번호 (8~20자)" />
                        </div>
                    </div>

                    <div className={profile.btnwrap}>
                        <button type="button" onClick={handleUpdate}>수정하기</button>
                        <button type="button" onClick={handleWithdraw}>회원탈퇴</button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default Profile;