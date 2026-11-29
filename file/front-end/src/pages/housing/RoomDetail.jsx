import React, { useEffect, useState } from 'react';
import Header from '../../common/Header';
import Footer from '../../common/Footer';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Breadcrumb from '../../common/Breadcrumb';
import styles from './RoomDetail.module.css';
import axios from 'axios';
import ContractPopup from '../contract/ContractPopup';

const NO_IMAGE = '/assets/images/thumbs/property-1.png';
const STATUS_LABEL = { VACANT: '공실', CONTRACTED: '계약 중' };
const STATUS_CLASS = { VACANT: styles.vacant, CONTRACTED: styles.contracted };

// 백엔드 이미지 주소 → Vite 프록시 경로로 변환
const toImageSrc = (url) => {
    if (!url) return NO_IMAGE;
    try { return new URL(url).pathname; } catch { return url; }
};

const RoomDetail = () => {

    const { buildingId, roomId } = useParams();
    const navigate = useNavigate();    
    const location = useLocation();

    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(0);
    const [open, setOpen] = useState(false);

    // 방 상세 조회
    useEffect(() => {
        setLoading(true);
        axios.get(`/api/housing/buildings/${buildingId}/rooms/${roomId}`)
            .then(({ data }) => {
                setRoom(data);
                setSelected(0);          // 다른 방으로 오면 첫 사진부터
            })
            .catch(e => alert(e.response?.data?.message ?? '방 정보를 불러오지 못했습니다.'))
            .finally(() => setLoading(false));
    }, [buildingId, roomId]);

    if (loading) return <p>불러오는 중...</p>;
    if (!room) return <p>방 정보를 찾을 수 없습니다.</p>;

    const won = (n) => `${Number(n).toLocaleString()}원`;

    const handleContract = () => {
        if (!sessionStorage.getItem('accessToken')) {
            navigate('/login', { state: { from: location.pathname } });
            alert("서비스 이용을 위해 로그인해주세요.");
            return;
        }
        setOpen(true);
    };
    
    return (
        <>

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
            <Breadcrumb 
                pageTitle="매물 정보"
                pageName="매물 정보"
            />

            <div className={styles.roomInfo}>
                <div className={styles.images}>
                    {/* 큰 사진: 선택된 번호의 사진 */}
                    <div className={styles.bigthumb}>
                        <div
                            className={styles.image}
                            style={{ backgroundImage: `url("${toImageSrc(room.imageUrls?.[selected])}")` }}
                            role="img"
                            aria-label={`${room.roomNumber}호 사진 ${selected + 1}`}
                        />
                    </div>

                    {/* 작은 사진 3장: 누르면 큰 사진이 바뀜 */}
                    <div className={styles.smallthumb}>
                        {(room.imageUrls ?? []).slice(0, 3).map((url, i) => (
                            <button
                                type="button"
                                key={url}
                                className={`${styles.smallitem} ${i === selected ? styles.selected : ''}`}
                                onClick={() => setSelected(i)}
                            >
                                <div
                                    className={styles.smallimage}
                                    style={{ backgroundImage: `url("${toImageSrc(url)}")` }}
                                    role="img"
                                    aria-label={`${room.roomNumber}호 사진 ${i + 1}`}
                                />
                            </button>
                        ))}
                    </div>
                </div>
                <div className={styles.roomText}>
                    <div className={styles.namewrap}>
                        <p className={styles.roomNumber}>{room.roomNumber}호</p>
                        <span className={`${styles.status} ${STATUS_CLASS[room.roomStatus]}`}>
                            {STATUS_LABEL[room.roomStatus]}
                        </span>
                    </div>
                    <div className={styles.defaultInfo}>
                        <dl>
                            <dt className={styles.infoTitle}>주소</dt>
                            <dd className={styles.infoCon}>{room.address}</dd>
                        </dl>
                        <dl>
                            <dt className={styles.infoTitle}>면적</dt>
                            <dd className={styles.infoCon}>{room.roomArea}</dd>
                        </dl>
                        <dl>
                            <dt className={styles.infoTitle}>옵션</dt>
                            <dd className={styles.infoOption}>
                                {room.roomOptions
                                ? room.roomOptions.split(',').map(option => (
                                    <span key={option} className={styles.option}>{option.trim()}</span>
                                ))
                                : '없음'}
                            </dd>
                        </dl>
                    </div>
                    <div className={styles.priceInfo}>
                        <p className={styles.priceTitle}>가격 정보</p>
                        <dl>
                            <dt className={styles.infoTitle}>월세</dt>
                            <dd className={styles.infoCon}>{won(room.monthlyRent)}</dd>
                        </dl>
                        <dl>
                            <dt className={styles.infoTitle}>보증금</dt>
                            <dd className={styles.infoCon}>{won(room.deposit)}</dd>
                        </dl>
                        <dl>
                            <dt className={styles.infoTitle}>관리비</dt>
                            <dd className={styles.infoCon}>{won(room.managementFee)}</dd>
                        </dl>
                    </div>
                    <dl>
                        <dt className={styles.infoDesTitle}>특이사항</dt>
                        <dd className={styles.infoDes}>{room.description}</dd>
                    </dl>
                    <div className={styles.contractbtn}>
                        <button
                            type="button"
                            onClick={handleContract}
                            disabled={room.roomStatus === 'CONTRACTED'}
                        >
                            {room.roomStatus === 'CONTRACTED' ? '계약 완료된 방' : '계약하기'}
                        </button>
                    </div>
                </div>
            </div>
            {open && (
                <ContractPopup
                    roomId={room.roomId}
                    buildingName = {room.buildingName}
                    roomName={`${room.roomNumber}호`}
                    deposit={room.deposit}
                    monthlyRent={room.monthlyRent}
                    managementFee={room.managementFee}
                    onClose={() => setOpen(false)}
                />
            )}

            {/* Footer */}
            <Footer/>
        </>
    );
};

export default RoomDetail;