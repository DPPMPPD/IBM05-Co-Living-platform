import React, { useState } from 'react';
import styles from './step1.module.css';

// 오늘 날짜를 'YYYY-MM-DD'로 (date 입력칸이 쓰는 모양)
const today = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

const PERIODS = [3, 6, 12];   // 백엔드가 받는 값 (개월, 숫자)

// 1단계: 입주일 · 이용기간 선택
const Step1 = ({ roomName, form, setForm, handleChange, next }) => {
    const [error, setError] = useState('');

    // 이용기간 버튼 클릭 → form.contract_period에 숫자로 저장
    const selectPeriod = (p) => {
        setForm(prev => ({ ...prev, contract_period: p }));
        setError('');
    };

    // '계약 신청' 클릭 → 빈 값 확인 후 2단계로
    const handleNext = () => {
        if (!form.move_in_Date) return setError('입주일을 선택해주세요.');
        if (form.move_in_Date < today()) return setError('입주일은 오늘 이후 날짜만 가능합니다.');
        if (!form.contract_period) return setError('이용기간을 선택해주세요.');
        setError('');
        next();
    };

    return (
        <div className={styles.step1}>
            <p className={styles.roomNumber}>{roomName}</p>

            <div className={styles.selectDate}>
                <p className={styles.inputTitle}>입주일을 선택하세요</p>
                {/* name이 form의 키와 같아야 handleChange가 그 칸에 저장함 */}
                <input type="date" name="move_in_Date" className={styles.dateInput}
                       value={form.move_in_Date || ''} min={today()} onChange={handleChange} />
            </div>

            <div className={styles.selectPeriod}>
                <p className={styles.inputTitle}>이용 기간을 선택하세요</p>
                <div className={styles.periodBtn}>
                    {PERIODS.map(p => (
                        <button key={p} type="button"
                                className={form.contract_period === p ? styles.on : ''}
                                onClick={() => selectPeriod(p)}>
                            {p}개월
                        </button>
                    ))}
                </div>
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.gocontract}>
                <button type="button" className={styles.gobtn} onClick={handleNext}>계약 신청</button>
            </div>
        </div>
    );
};

export default Step1;