import React, { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './ExtendPopup.module.css';

const PERIODS = [3, 6, 12];   // 백엔드가 받는 연장 기간 (개월)

// 5000000 → '5,000,000원'
const won = (n) => (n === null || n === undefined || n === '' ? '-' : `${Number(n).toLocaleString()}원`);

// '2026-10-23' → '2026년 10월 23일'
const krDate = (ymd) => {
    const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : '-';
};

// 오늘을 '2026년 11월 6일' 모양으로
const todayKr = () => {
    const d = new Date();
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
};

// 임대인 정보 (고정값 - 피그마 기준)
const LANDLORD = {
    name: '트러스테이 주식회사',
    address: '서울특별시 강남구 테헤란로 123, 16층',
    phone: '02-2459-4989',
};

// 계약 연장 팝업
//   1. 연장 신청 화면 (contract_extend_pop)  ⇄  2. 계약서 미리보기 (contract_extend_pdf)
//
// 쓰는 곳에서 넘겨줄 것
//   contract   : 연장할 원계약 (GET /api/contracts/me 응답 1개)
//   memberName : 현재 계약 정보의 이름
//   onClose    : 팝업 닫기
//   onDone     : (선택) 연장 신청 성공 후 닫을 때 실행 - 예: 계약 정보 다시 불러오기
const ExtendPopup = ({ contract, memberName, onClose, onDone }) => {
    const [view, setView] = useState('form');        // 'form' 연장 신청 / 'pdf' 계약서 미리보기
    const [period, setPeriod] = useState(12);        // 선택한 연장 기간
    const [preview, setPreview] = useState(null);    // 연장 미리보기 (새 기간·금액·임차인 정보)
    const [agreed, setAgreed] = useState(false);
    const [sending, setSending] = useState(false);   // 신청 중 (중복 클릭 막기)
    const [done, setDone] = useState(false);         // 연장 신청 성공
    const [error, setError] = useState('');

    // 기간을 고를 때마다 GET /api/contracts/{id}/renewal/preview?contractPeriod= (저장 안 함, 계산만)
    useEffect(() => {
        setPreview(null);
        setError('');
        axios.get(`/api/contracts/${contract.contractId}/renewal/preview`, { params: { contractPeriod: period } })
            .then(res => setPreview(res.data))
            .catch(err => setError(err.response?.data?.message || '연장 정보를 불러오지 못했습니다.'));
    }, [contract.contractId, period]);

    // [연장신청] 클릭 → POST /api/contracts/{id}/renewal
    const handleSubmit = async () => {
        if (!agreed) return setError('계약 내용에 동의해주세요.');
        setSending(true);
        setError('');
        try {
            await axios.post(`/api/contracts/${contract.contractId}/renewal`, {
                contractPeriod: period,
                specialTerms: null,
                agreed: true,
            });
            setDone(true);
        } catch (err) {
            setError(err.response?.data?.message || '연장 신청에 실패했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            setSending(false);
        }
    };

    // 닫기: 신청이 끝났으면 부모에게 알리고 닫기
    const handleClose = () => {
        if (sending) return;
        if (done) onDone?.();
        onClose();
    };

    const currentRows = [
        { label: '이름',     value: memberName || '-' },
        { label: '계약기간', value: `${krDate(contract.moveInDate)}  ~  ${krDate(contract.endDate)}` },
        { label: '보증금',   value: won(contract.deposit) },
        { label: '월세',     value: won(contract.monthlyRent) },
        { label: '관리비',   value: won(contract.maintenanceFee) },
    ];
    const changedRows = [
        { label: '이름',     value: preview?.tenantName || memberName || '-' },
        { label: '계약기간', value: preview ? `${krDate(preview.moveInDate)}  ~  ${krDate(preview.endDate)}` : '-' },
        { label: '보증금',   value: won(preview?.deposit) },
        { label: '월세',     value: won(preview?.monthlyRent) },
        { label: '관리비',   value: won(preview?.maintenanceFee) },
    ];

    return (
        <div className={styles.backdrop} onClick={handleClose}>
            <div className={`${styles.popup} ${view === 'pdf' ? styles.pdfPop : ''}`} onClick={e => e.stopPropagation()}>
                {view === 'form' ? (
                    /* ===================== 1. 연장 신청 ===================== */
                    <>
                        <div className={styles.titleRow}>
                            <p className={styles.title}>계약연장신청</p>
                            <button type="button" className={styles.smallBtn} onClick={() => setView('pdf')} disabled={!preview}>
                                미리보기
                            </button>
                        </div>

                        <p className={styles.groupTitle}>현재 계약 정보</p>
                        <div className={styles.infoList}>
                            {currentRows.map(r => (
                                <div key={r.label} className={styles.row}>
                                    <span className={styles.label}>{r.label}</span>
                                    <span className={styles.value}>{r.value}</span>
                                </div>
                            ))}
                        </div>

                        <p className={styles.groupTitle}>이용기간 선택</p>
                        <div className={styles.periodBtn}>
                            {PERIODS.map(p => (
                                <button key={p} type="button" className={period === p ? styles.on : ''}
                                        onClick={() => setPeriod(p)} disabled={done}>
                                    {p}개월
                                </button>
                            ))}
                        </div>

                        <p className={styles.groupTitle}>변경된 계약 정보</p>
                        <div className={styles.infoList}>
                            {changedRows.map(r => (
                                <div key={r.label} className={styles.row}>
                                    <span className={styles.label}>{r.label}</span>
                                    <span className={styles.value}>{r.value}</span>
                                </div>
                            ))}
                        </div>

                        <label className={styles.agree}>
                            <input type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); setError(''); }} disabled={done} />
                            <span>
                                본인은 계약서의 계약 기간, 보증금, 월세 및 기타 계약 조건을 충분히 확인하였으며,<br />
                                해당 내용을 이해하고 동의합니다.
                            </span>
                        </label>

                        {error && <p className={styles.message}>{error}</p>}
                        {done && <p className={styles.message}>연장 신청이 완료되었습니다. 입금 대기 현황에서 결제해주세요.</p>}

                        <div className={styles.btnRow}>
                            {done ? (
                                <button type="button" className={styles.smallBtn} onClick={handleClose}>닫기</button>
                            ) : (
                                <button type="button" className={styles.smallBtn} onClick={handleSubmit} disabled={sending || !preview}>
                                    {sending ? '신청 중...' : '연장신청'}
                                </button>
                            )}
                        </div>

                        <p className={styles.date}>{todayKr()}</p>
                    </>
                ) : (
                    /* ===================== 2. 계약서 미리보기 ===================== */
                    <ExtendDocument contract={contract} preview={preview} onBack={() => setView('form')} />
                )}
            </div>
        </div>
    );
};

// 연장 계약서 미리보기 (같은 파일 안에서만 씀)
const ExtendDocument = ({ contract, preview, onBack }) => {
    const feeManwon = preview?.maintenanceFee ? Number(preview.maintenanceFee) / 10000 : 'OO';   // 150000 → 15

    const partyRows = [
        { label: '계약 대상',      value: `${preview.buildingName || ''} ${preview.roomNumber || ''}호`.trim() },
        { label: '기존 계약 기간', value: `${krDate(contract.moveInDate)} ~ ${krDate(contract.endDate)}` },
        { label: '연장 계약 기간', value: `${krDate(preview.moveInDate)} ~ ${krDate(preview.endDate)}` },
        { label: '보증금',         value: won(preview.deposit) },
        { label: '월세',           value: won(preview.monthlyRent) },
        { label: '관리비',         value: won(preview.maintenanceFee) },
    ];

    const specialTerms = [
        '임대인은 잔금 지급일까지 등기부상 근저당권 등 권리관계를 현 상태로 유지하며, 이를 위반할 경우 임차인은 계약을 해제할 수 있다.',
        '임차인은 임대인의 사전 서면 동의 없이 건물의 구조를 변경하거나 전대할 수 없다.',
        '계약 기간 중 발생하는 소모품 교체 및 경미한 수선은 임차인이, 건물 주요 설비(보일러, 배관, 누수 등)의 수리는 임대인이 부담한다.',
        `관리비는 매월 ${feeManwon}만 원으로 하며, 전기·가스·수도 요금은 임차인이 실사용량에 따라 별도 납부한다.`,
        '임차인은 계약 종료 시 원상복구 후 명도하며, 통상적인 사용에 따른 마모는 원상복구 범위에서 제외한다.',
    ];

    return (
        <>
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
                        <th>성명</th><td>{preview.tenantName || '-'}</td>
                    </tr>
                    <tr><th>생년월일</th><td>{preview.tenantBirthDate || '-'}</td></tr>
                    <tr><th>연락처</th><td>{preview.tenantPhone || '-'}</td></tr>
                </tbody>
            </table>

            {/* 2. 연장 계약 내용 */}
            <p className={styles.secTitle}>2. 연장 계약 내용</p>
            <table className={`${styles.table} ${styles.small}`}>
                <tbody>
                    {partyRows.map(r => (
                        <tr key={r.label}>
                            <th className={styles.party}>{r.label}</th>
                            <td>{r.value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* 3. 특약 사항 (여러 줄이라 li, 줄 간격 넓게) */}
            <p className={styles.secTitle}>3. 특약 사항</p>
            <ul className={styles.terms}>
                {specialTerms.map((t, i) => <li key={i}>{t}</li>)}
            </ul>

            <p className={styles.date}>{todayKr()}</p>

            <div className={styles.btnRow}>
                <button type="button" className={styles.smallBtn} onClick={onBack}>닫기</button>
            </div>
        </>
    );
};

export default ExtendPopup;