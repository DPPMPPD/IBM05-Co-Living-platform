import React from 'react';
import styles from './step4.module.css';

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

// 임대인 정보 (고정값 - 피그마 기준)
const LANDLORD = {
    name: '트러스테이 주식회사',
    address: '서울특별시 강남구 테헤란로 123, 16층',
    phone: '02-2459-4989',
};

// 4단계: 계약서 미리보기 (3단계 '미리보기'로 열고, '닫기'로 3단계에 돌아감)
const Step4 = ({ roomName, form, goStep }) => {
    const endDate = calcEndDate(form.move_in_Date, form.contract_period);
    const m = form.member || {};
    const feeManwon = form.managementFee ? Number(form.managementFee) / 10000 : 'OO';   // 150000 → 15

    const contractRows = [
        { label: '계약 대상', value: roomName },
        { label: '계약 기간', value: `${krDate(form.move_in_Date)} ~ ${krDate(endDate)}` },
        { label: '보증금',    value: won(form.deposit) },
        { label: '월세',      value: won(form.monthlyRent) },
        { label: '관리비',    value: won(form.managementFee) },
    ];

    const specialTerms = [
        '임대인은 잔금 지급일까지 등기부상 근저당권 등 권리관계를 현 상태로 유지하며, 이를 위반할 경우 임차인은 계약을 해제할 수 있다.',
        '임차인은 임대인의 사전 서면 동의 없이 건물의 구조를 변경하거나 전대할 수 없다.',
        '계약 기간 중 발생하는 소모품 교체 및 경미한 수선은 임차인이, 건물 주요 설비(보일러, 배관, 누수 등)의 수리는 임대인이 부담한다.',
        `관리비는 매월 ${feeManwon}만 원으로 하며, 전기·가스·수도 요금은 임차인이 실사용량에 따라 별도 납부한다.`,
        '임차인은 계약 종료 시 원상복구 후 명도하며, 통상적인 사용에 따른 마모는 원상복구 범위에서 제외한다.',
    ];

    return (
        <div className={styles.step4}>
            <div className={styles.logo}>
                <img src="/assets/images/logo/trustay_logo.png" alt="Trustay" />
            </div>
            <p className={styles.docTitle}>임대차 계약서</p>

            {/* 1. 계약 당사자 */}
            <p className={styles.secTitle}>1. 계약 당사자</p>
            <table className={styles.table}>
                <tbody>
                    <tr>
                        <th rowSpan={3} className={styles.party}>임대인 (갑)</th>
                        <th>성명(또는 회사명)</th><td>{LANDLORD.name}</td>
                    </tr>
                    <tr><th>주소</th><td>{LANDLORD.address}</td></tr>
                    <tr><th>연락처</th><td>{LANDLORD.phone}</td></tr>
                    <tr>
                        <th rowSpan={3} className={styles.party}>임차인 (을)</th>
                        <th>성명</th><td>{m.name || '-'}</td>
                    </tr>
                    <tr><th>생년월일</th><td>{m.birthDate || '-'}</td></tr>
                    <tr><th>연락처</th><td>{m.phone || '-'}</td></tr>
                </tbody>
            </table>

            {/* 2. 계약 내용 */}
            <p className={styles.secTitle}>2. 계약 내용</p>
            <table className={`${styles.table} ${styles.small}`}>
                <tbody>
                    {contractRows.map(r => (
                        <tr key={r.label}>
                            <th className={styles.party}>{r.label}</th>
                            <td>{r.value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* 3. 특약 사항 */}
            <p className={styles.secTitle}>3. 특약 사항</p>
            <ul className={styles.terms}>
                {specialTerms.map((t, i) => <li key={i}>{t}</li>)}
            </ul>

            <p className={styles.date}>{todayKr()}</p>

            <div className={styles.btnRow}>
                <button type="button" className={styles.smallBtn} onClick={() => goStep(3)}>닫기</button>
            </div>
        </div>
    );
};

export default Step4;