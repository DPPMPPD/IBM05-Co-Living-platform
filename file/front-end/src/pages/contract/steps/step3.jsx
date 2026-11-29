// step3.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styles from './step3.module.css';

// 5000000 → '5,000,000원'
const won = (n) => (n === null || n === undefined || n === '' ? '-' : `${Number(n).toLocaleString()}원`);

// '2026-10-28' → '2026년 10월 28일'
const krDate = (ymd) => {
    const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : '-';
};

// 오늘을 '2026년 11월 4일' 모양으로
const todayKr = () => {
    const d = new Date();
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
};

// 계약 종료일 - 백엔드 Contract.calculateEndDate와 같은 규칙
const calcEndDate = (ymd, months) => {
    if (!ymd || !months) return '';
    const [y, m, d] = ymd.split('-').map(Number);
    const total = (m - 1) + Number(months);
    const ty = y + Math.floor(total / 12);
    const tm = total % 12;
    const lastDay = new Date(ty, tm + 1, 0).getDate();
    const after = new Date(ty, tm, Math.min(d, lastDay));
    if (after.getDate() >= d) after.setDate(after.getDate() - 1);
    const mm = String(after.getMonth() + 1).padStart(2, '0');
    const dd = String(after.getDate()).padStart(2, '0');
    return `${after.getFullYear()}-${mm}-${dd}`;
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

// 3단계: 계약서 확인 · 동의 · 신청 (여기서 axios로 계약 신청)
const Step3 = ({ roomId, form, setForm, goStep, onClose }) => {
    const navigate = useNavigate();                  // [결제] → 청구 내역 조회로 이동
    const [sending, setSending] = useState(false);   // 중복 클릭 막기
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);      // 신청 성공 응답

    const endDate = calcEndDate(form.move_in_Date, form.contract_period);

    const rows = [
        { label: '이름',     value: form.member?.name || '-' },
        { label: '계약기간', value: `${krDate(form.move_in_Date)}  ~  ${krDate(endDate)}` },
        { label: '보증금',   value: won(form.deposit) },
        { label: '월세',     value: won(form.monthlyRent) },
        { label: '관리비',   value: won(form.managementFee) },
    ];

    // 동의 체크 (form에 저장해야 4단계(미리보기) 갔다 와도 체크가 유지됨)
    const toggleAgree = (e) => {
        setForm(prev => ({ ...prev, agreed: e.target.checked }));
        setError('');
    };

    // '신청' 클릭 → POST /api/contracts
    const handleSubmit = async () => {
        if (!form.agreed) return setError('계약 내용에 동의해주세요.');
        setError('');
        setSending(true);
        try {
            // ⚠ 보내는 이름은 백엔드 ContractApplyRequest와 똑같아야 함 (form 키 이름과 다름)
            const res = await axios.post('/api/contracts', {
                roomId: roomId,
                moveInDate: form.move_in_Date,         // '2026-11-04'
                contractPeriod: form.contract_period,  // 3 / 6 / 12
                specialTerms: null,
                agreed: true,
            }, { headers: authHeaders() });
            setResult(res.data);   // { contract, initialBillId, initialBillAmount, initialBillDueDate }
        } catch (err) {
            setError(err.response?.data?.message || '계약 신청에 실패했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            setSending(false);
        }
    };

    // 신청 성공 화면: [결제] → 마이페이지 청구 내역 조회로 이동
    if (result) {
        return (
            <div className={`${styles.step3_1} ${styles.done}`}>
                <p className={styles.doneMsg}>신청이 완료되었습니다.</p>
                <p className={styles.doneSub}>결제는 청구 내역 조회에서 할 수 있습니다.</p>
                <button type="button" className={styles.smallBtn} onClick={() => navigate('/mypage/total-amount')}>결제</button>
            </div>
        );
    }

    return (
        <div className={styles.step3}>
            <div className={styles.titleRow}>
                <p className={styles.title}>계약서</p>
                <button type="button" className={styles.smallBtn} onClick={() => goStep(4)}>미리보기</button>
            </div>

            <p className={styles.groupTitle}>현재 계약 정보</p>
            <div className={styles.infoList}>
                {rows.map(r => (
                    <div key={r.label} className={styles.row}>
                        <span className={styles.label}>{r.label}</span>
                        <span className={styles.value}>{r.value}</span>
                    </div>
                ))}
            </div>

            <p className={styles.groupTitle}>이용기간</p>
            <span className={styles.badge}>{form.contract_period}개월</span>

            <label className={styles.agree}>
                <input type="checkbox" checked={!!form.agreed} onChange={toggleAgree} />
                <span>
                    본인은 계약서의 계약 기간, 보증금, 월세 및 기타 계약 조건을 충분히 확인하였으며,<br />
                    해당 내용을 이해하고 동의합니다.
                </span>
            </label>

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.btnRow}>
                <button type="button" className={styles.smallBtn} onClick={handleSubmit} disabled={sending}>
                    {sending ? '신청 중...' : '신청'}
                </button>
            </div>

            <p className={styles.date}>{todayKr()}</p>
        </div>
    );
};

export default Step3;