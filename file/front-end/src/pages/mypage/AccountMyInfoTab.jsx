import React, { useEffect, useState } from 'react';
import axios from 'axios';
import mypage from './Mypage.module.css';
import styles from './AccountMyInfoTab.module.css';
import ExtendPopup from './ExtendPopup';

const NO_IMAGE = '/assets/images/thumbs/property-1.png';   // 사진이 없을 때

// 백엔드가 준 이미지 주소(http://localhost:8080/api/housing/images/...)를 /api/housing/images/...로 바꿈 (Vite 프록시 사용)
const toImageSrc = (url) => {
    if (!url) return NO_IMAGE;
    try { return new URL(url).pathname; } catch { return url; }
};

// 5000000 → '5,000,000원'
const won = (n) => (n === null || n === undefined || n === '' ? '-' : `${Number(n).toLocaleString()}원`);

// '2026-10-23' → '2026년 10월 23일'
const krDate = (ymd) => {
    const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}년 ${m[2]}월 ${m[3]}일` : '-';
};

// 계약 구분 · 상태 → 화면 글자
const TYPE_TEXT = { NEW: '신규', RENEWAL: '연장' };
const STATUS_TEXT = {
    APPLIED: '신청', REVIEWING: '승인 대기', ACTIVE: '계약완료',
    CANCELED: '취소', TERMINATED: '중도 해지', EXPIRED: '계약 종료',
};

// 내 계약 여러 개 중 보여줄 1개: 계약완료 > 승인 대기 > 신청 > 가장 최근
const pickContract = (list) => {
    for (const status of ['ACTIVE', 'REVIEWING', 'APPLIED']) {
        const found = list.find(c => c.contractStatus === status);
        if (found) return found;
    }
    // 없으면(null) 보여줄 게 없다고 처리
    return list[0] || null;
};

// 마이페이지 - 계약 정보 조회
const AccountMyInfoTab = () => {
    const [contract, setContract] = useState(null);   // 계약 (contract-service)
    const [room, setRoom] = useState(null);           // 방 사진·면적 (housing)
    const [member, setMember] = useState(null);       // 이름·연락처·이메일·주소 (member)
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [imgIndex, setImgIndex] = useState(0);      // 지금 보이는 사진 번호
    const [showExtend, setShowExtend] = useState(false);

    // 계약 → (방, 회원) 순서로 불러오기 (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
    const load = async () => {
        setLoading(true);
        setError('');
        try {
            // 고른 방의 계약 정보
            const res = await axios.get('/api/contracts/me');
            const picked = pickContract(res.data);
            setContract(picked);
            if (!picked) return;

            // 방·회원 정보는 하나가 실패해도 나머지는 보여주도록 따로 처리
            const [roomRes, memberRes] = await Promise.allSettled([
                axios.get(`/api/housing/buildings/${picked.buildingId}/rooms/${picked.roomId}`),
                axios.get('/api/members/me'),
            ]);
            if (roomRes.status === 'fulfilled') setRoom(roomRes.value.data);
            if (memberRes.status === 'fulfilled') setMember(memberRes.value.data);
        } catch (err) {
            setError(err.response?.data?.message || '계약 정보를 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);   // 화면이 처음 열릴 때 한 번

        if (loading) return <div className={styles.card}><p className={styles.title}>계약 정보 조회</p><p className={styles.notice}>불러오는 중입니다...</p></div>;
    if (error)   return <div className={styles.card}><p className={styles.title}>계약 정보 조회</p><p className={styles.notice}>{error}</p></div>;
    if (!contract) return <div className={styles.card}><p className={styles.title}>계약 정보 조회</p><p className={styles.notice}>계약 정보가 없습니다.</p></div>;

    const images = room?.imageUrls?.length ? room.imageUrls : [null];
    const prevImg = () => setImgIndex(i => (i - 1 + images.length) % images.length);
    const nextImg = () => setImgIndex(i => (i + 1) % images.length);

    const tenantRows = [
        { label: '이름',        value: member?.name },
        { label: '핸드폰 번호', value: member?.phone },
        { label: '이메일',      value: member?.email },
        { label: '주소',        value: member?.address },
    ];
    const moneyRows = [
        { label: '보증금', value: won(contract.deposit) },
        { label: '월세',   value: won(contract.monthlyRent) },
        { label: '관리비', value: won(contract.maintenanceFee) },
    ];

    return (
        <>
        <div className={mypage.pagecon}>
            {/* 제목 + 신규/연장 */}
            <div className={styles.titleRow}>
                <p className={styles.title}>계약정보조회</p>
                <span className={styles.badge}>{TYPE_TEXT[contract.contractType] || contract.contractType}</span>
            </div>

            {/* 계약기간 + 상태 */}
            <div className={styles.periodRow}>
                <span className={styles.periodLabel}>계약기간</span>
                <span>{krDate(contract.moveInDate)} ~ {krDate(contract.endDate)}</span>
                <span className={styles.badge}>{STATUS_TEXT[contract.contractStatus] || contract.contractStatus}</span>
            </div>

            <div className={styles.body}>
                {/* 왼쪽: 방 사진 + 면적 */}
                <div className={styles.photoBox}>
                    <div className={styles.photo}>
                        <img src={toImageSrc(images[imgIndex])} alt="방 사진" />
                        {images.length > 1 && (
                            <>
                                <button type="button" className={`${styles.arrow} ${styles.arrowLeft}`} onClick={prevImg}>‹</button>
                                <button type="button" className={`${styles.arrow} ${styles.arrowRight}`} onClick={nextImg}>›</button>
                            </>
                        )}
                    </div>
                    <div className={styles.area}>
                        <span className={styles.label}>면적</span>
                        <span className={styles.value}>{room?.roomArea || '-'}</span>
                    </div>
                </div>

                {/* 오른쪽: 입주 계약 정보 + 금액 정보 */}
                <div className={styles.infoBox}>
                    <div className={styles.infoGroup}>
                        <p className={styles.infoTitle}>입주 계약 정보</p>
                        {tenantRows.map(r => (
                            <div key={r.label} className={styles.row}>
                                <span className={styles.label}>{r.label}</span>
                                <span className={styles.value}>{r.value || '-'}</span>
                            </div>
                        ))}
                    </div>

                    <div className={`${styles.infoGroup} ${styles.line}`}>
                        <p className={styles.infoTitle}>금액 정보</p>
                        {moneyRows.map(r => (
                            <div key={r.label} className={styles.row}>
                                <span className={styles.label}>{r.label}</span>
                                <span className={styles.value}>{r.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* 연장신청: 계약완료(ACTIVE) 계약만 가능 (백엔드 규칙) */}
            {contract.contractStatus === 'ACTIVE' && (
                <div className={styles.btnRow}>
                    <button type="button" className={styles.smallBtn} onClick={() => setShowExtend(true)}>연장신청</button>
                </div>
            )}
        </div>

        {/* 팝업은 카드 바깥에 둠: 카드의 .card p 규칙이 팝업 글자 간격을 바꾸지 않게 */}
        {showExtend && (
            <ExtendPopup
                contract={contract}
                memberName={member?.name}
                onClose={() => setShowExtend(false)}
                onDone={load}   // 연장 신청 후 다시 불러오기
            />
        )}
        </>
    );
};

export default AccountMyInfoTab;