import React, { useEffect, useState } from 'react';
import axios from 'axios';
import mypage from './Mypage.module.css';
import styles from './AccountPaymentTab.module.css';
import CancelPopup from './CancelPopup';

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

const TYPE_TEXT = { NEW: '신규', RENEWAL: '연장' };

// ---------------- 입금 대기 계약 카드 1개 ----------------
const PaymentCard = ({ contract, room, member, onCancel }) => {
    const [imgIndex, setImgIndex] = useState(0);   // 지금 보이는 사진 번호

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
                <span className={styles.badge}>입금 대기</span>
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

            {/* 취소: 신청(APPLIED) 상태 계약만 취소 가능 (백엔드 규칙) */}
            <div className={styles.btnRow}>
                <button type="button" className={styles.smallBtn} onClick={() => onCancel(contract.contractId)}>취소</button>
            </div>
        </div>
    );
};

// ---------------- 마이페이지 - 입금 대기 현황 ----------------
const AccountPaymentTab = () => {
    const [contracts, setContracts] = useState([]);   // 입금 대기(APPLIED) 계약들
    const [rooms, setRooms] = useState({});           // { 계약번호: 방 정보(사진·면적) }
    const [member, setMember] = useState(null);       // 이름·연락처·이메일·주소
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancelId, setCancelId] = useState(null);   // 취소 팝업을 띄울 계약 번호 (null이면 닫힘)

    // 내 계약 → 신청(APPLIED)만 남김 → 방·회원 정보 불러오기
    // (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
    const load = async () => {
        setLoading(true);
        setError('');
        try {
            // 받은 목록 중 상태가 APPLIED, 즉 신청만 하고 결제하지 않은 계약만 filter로 남김
            const res = await axios.get('/api/contracts/me');
            const waiting = res.data.filter(c => c.contractStatus === 'APPLIED');
            setContracts(waiting);
            if (waiting.length === 0) return;

            // 방·회원 정보는 하나가 실패해도 나머지는 보여주도록 따로 처리
            const [memberRes, ...roomResList] = await Promise.allSettled([
                axios.get('/api/members/me'),
                ...waiting.map(c => axios.get(`/api/housing/buildings/${c.buildingId}/rooms/${c.roomId}`)),
            ]);
            if (memberRes.status === 'fulfilled') setMember(memberRes.value.data);

            const roomMap = {};
            roomResList.forEach((r, i) => {
                if (r.status === 'fulfilled') roomMap[waiting[i].contractId] = r.value.data;
            });
            setRooms(roomMap);
        } catch (err) {
            setError(err.response?.data?.message || '계약 정보를 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);   // 화면이 처음 열릴 때 한 번

        return (
        <>
        {/* 카드들을 위아래로 쌓는 그릇 */}
        <div className={styles.list}>
                        {loading && <div className={mypage.pagecon}><p className={styles.title}>입금 대기 현황</p><p className={styles.notice}>불러오는 중입니다...</p></div>}
            {!loading && error && <div className={mypage.pagecon}><p className={styles.title}>입금 대기 현황</p><p className={styles.notice}>{error}</p></div>}
            {!loading && !error && contracts.length === 0 && (
                <div className={mypage.pagecon}>
                    <p className={styles.title}>입금 대기 현황</p>
                    <p className={styles.notice}>입금 대기 중인 계약이 없습니다.</p>
                </div>
            )}

            {!loading && !error && contracts.map(c => (
                <PaymentCard key={c.contractId} contract={c} room={rooms[c.contractId]} member={member} onCancel={setCancelId} />
            ))}
        </div>

        {/* 팝업은 카드 바깥에 둠: 카드의 .card p 규칙이 팝업 글자 간격을 바꾸지 않게 */}
        {cancelId && (
            <CancelPopup
                contractId={cancelId}
                onClose={() => setCancelId(null)}
                onCanceled={load}   // 취소 후 목록 다시 불러오기
            />
        )}
        </>
    );
};

export default AccountPaymentTab;