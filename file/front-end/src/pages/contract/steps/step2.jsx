import React, { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './step2.module.css';

// '2000-04-28' → '2000년 04월 28일' (모양이 다르면 그대로)
const krDate = (ymd) => {
    const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : (ymd || '');
};

// 로그인 정보 헤더 (저장 이름 'accessToken', 'memberId'는 팀에서 정한 이름으로 바꾸기)
const authHeaders = () => {
    const headers = {};
    const token = localStorage.getItem('accessToken');
    const memberId = localStorage.getItem('memberId');
    if (token) headers.Authorization = `Bearer ${token}`;
    if (memberId) headers['X-Member-Id'] = memberId;   // 게이트웨이 없이 테스트할 때용
    return headers;
};

// 2단계: 인적사항 확인 (member 서비스에서 받아와서 보여주기만 함)
const Step2 = ({ form, setForm, next }) => {
    const [loading, setLoading] = useState(!form.member);   // 이미 받아온 적 있으면 다시 안 부름
    const [error, setError] = useState('');

    useEffect(() => {
        if (form.member) return;
        // ⚠ 주소는 member 담당자와 확인 후 바꾸기
        axios.get('/api/members/me/contract-info', { headers: authHeaders() })
            .then(res => setForm(prev => ({ ...prev, member: res.data })))
            .catch(err => setError(err.response?.data?.message || '회원 정보를 불러오지 못했습니다.'))
            .finally(() => setLoading(false));
    }, []);   // 처음 열릴 때 한 번만

    const m = form.member || {};
    const rows = [
        { label: '이름',     value: m.name },
        { label: '생년월일', value: krDate(m.birthDate) },
        { label: '연락처',   value: m.phone },
        { label: '주소',     value: m.address },
    ];

    return (
        <div className={styles.step2}>
            <p className={styles.title}>인적사항이 맞는지 확인해주세요.</p>

            <div className={styles.infoList}>
                {rows.map(r => (
                    <div key={r.label} className={styles.row}>
                        <span className={styles.label}>{r.label}</span>
                        <input type="text" className={styles.input} value={r.value || ''}
                               placeholder={loading ? '불러오는 중...' : ''} readOnly />
                    </div>
                ))}
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.gocontract}>
                <button type="button" className={styles.gobtn} onClick={next} disabled={loading}>완료</button>
            </div>
        </div>
    );
};

export default Step2;