import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { REGIONS } from '../constants/region';
import styles from './RegionTabs.module.css';

const NO_IMAGE = '/assets/images/thumbs/property-1.png';   // 사진이 없을 때

// 백엔드 이미지 주소를 현재 사이트 경로로 (BuildingList와 같은 방식)
const toImageSrc = (url) => {
    if (!url) return NO_IMAGE;
    try { return new URL(url).pathname; } catch { return url; }
};

// 금액 3000000 → "3,000,000"
const won = (n) => Number(n ?? 0).toLocaleString();

const RegionTabs = () => {

    const [region, setRegion] = useState(REGIONS[0]);     // 고른 지역
    const [rooms, setRooms] = useState([]);               // 그 지역 최신 방 6개

    // 지역이 바뀔 때마다 최신 방 6개 조회
    useEffect(() => {
        axios.get('/api/housing/rooms/latest', { params: { region, vacantOnly: true } })
            .then(({ data }) => setRooms(data))           // 배열로 바로 옴
            .catch(e => console.error('지역 매물 조회 실패', e));
    }, [region]);

    return (
        <>
            <div className={styles.container}>
                <section className={styles.regionwrap}>
                    <h2 className={styles.title}>우리 지역은?</h2>

                    <ul className={styles.tabs}>
                        {REGIONS.map(name => (
                            <li key={name}>
                                <button
                                    type="button"
                                    className={`${styles.tab} ${name === region ? styles.active : ''}`}
                                    onClick={() => setRegion(name)}
                                >
                                    {name}
                                </button>
                            </li>
                        ))}
                    </ul>

                    {/* 고른 지역의 최신 방 6개 */}
                    <div className={styles.wrap}>
                        {rooms.length === 0 ? (
                            <p>{region}에 입주 가능한 방이 없습니다.</p>
                        ) : (
                            rooms.map(room => (
                                <div className={styles.item} key={room.roomId}>
                                    <Link to={`/housing/buildings/${room.buildingId}/rooms/${room.roomId}`} className={styles.link}>
                                        <div className={styles.thumb}>
                                            <div
                                                className={styles.image}
                                                style={{ backgroundImage: `url("${toImageSrc(room.thumbUrl)}")` }}
                                                role="img"
                                                aria-label={`${room.buildingName} ${room.roomNumber}호`}
                                            />
                                        </div>
                                        <span className={`${styles.status} ${styles.vacant}`}>공실</span>
                                        <div className={styles.textwrap}>
                                            <p className={`${styles.name} ${styles.text}`}>{room.buildingName} {room.roomNumber}호</p>
                                            <p className={`${styles.price} ${styles.text}`}>
                                                보증금 {won(room.deposit)}원 / 월세 {won(room.monthlyRent)}원
                                            </p>
                                            <p className={`${styles.etc} ${styles.text}`}>
                                                관리비 {won(room.managementFee)}원 / 면적 {room.roomArea}
                                            </p>
                                        </div>
                                    </Link>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </>
    );
};

export default RegionTabs;