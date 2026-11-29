import React, { useState } from 'react';
import styles from './ContractPopup.module.css';
import Step1 from './steps/step1';
import Step2 from './steps/step2';
import Step3 from './steps/step3';
import Step4 from './steps/step4';

// 오늘 날짜를 YYYY-MM-DD로 (한국 시간 기준)
export const today = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

// 금액 표시
export const won = (n) => `${Number(n).toLocaleString()}원`;

const STEPS = { 1: Step1, 2: Step2, 3: Step3, 4: Step4};

const ContractPopup = ({ roomId, roomName, deposit, monthlyRent, managementFee, onClose }) => {
    const [step, setStep] = useState(1);

    // 모든 단계가 같이 쓰는 값
    const [form, setForm] = useState({
        deposit,
        monthlyRent,
        managementFee,
        move_in_Date: today(),    // 입주일
        contract_period: '',            // 이용기간
    });

    // 입력칸 공통 처리: 숫자 칸만 숫자로 저장
    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setForm(prev => ({ ...prev, [name]: type === 'number' && value !== '' ? Number(value) : value }));
    };

    // 각 단계 파일에 넘겨줄 것
    const stepProps = {
        roomId,
        roomName,
        form,
        setForm,
        handleChange,
        onClose,
        next: () => setStep(s => s + 1),
        prev: () => setStep(s => s - 1),
        goStep: (n) => setStep(n),
    };

    const CurrentStep = STEPS[step];

    return (
        <div className={styles.backdrop} onClick={onClose}>
            <div className={`${styles.popup} ${styles[`step${step}`]}`} onClick={e => e.stopPropagation()}>
                <CurrentStep {...stepProps} />
            </div>
        </div>
    );
};

export default ContractPopup;