import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../../common/Header';
import Footer from '../../common/Footer';
import Breadcrumb from '../../common/Breadcrumb';
import PageTitle from '../../common/PageTitle';
import styles from './RoomList.module.css';
import axios from 'axios';

// 건물 안 방 목록 페이지 (/housing/buildings/:buildingId/rooms)
// 페이지 틀 + 방 카드 + 검색 필터(사이드바) + 페이지네이션을 한 파일에 모음

const NO_IMAGE = '/assets/images/thumbs/property-1.png';
const STATUS_LABEL = { VACANT: '공실', CONTRACTED: '계약 중' };
const STATUS_CLASS = { VACANT: styles.vacant, CONTRACTED: styles.contracted };

const won = (n) => `${Number(n).toLocaleString()}원`;

const toImageSrc = (url) => {
    if (!url) return NO_IMAGE;
    try { return new URL(url).pathname; } catch { return url; }
}; 

// ---------------- 방 카드 1개 ----------------
const RoomCard = ({ buildingId, room }) => {
    const detailURL = `/housing/buildings/${buildingId}/rooms/${room.roomId}`;

    return (
        <div className={styles.item}>
            <Link to={detailURL} className={styles.link}>
                <div className={styles.thumb}>
                    <div
                        className={styles.image}
                        style={{ backgroundImage: `url("${toImageSrc(room.thumbUrl)}")` }}
                        role="img"
                        aria-label={`${room.roomNumber}호`}
                    />
                    <span className={`${styles.status} ${STATUS_CLASS[room.roomStatus]}`}>
                        {STATUS_LABEL[room.roomStatus]}
                    </span>
                </div>
                <div className={styles.textwrap}>
                    <p className={`${styles.name} ${styles.text}`}>{room.roomNumber}호</p>
                    <div className={styles.pricewrap}>
                        <dl>
                            <dt className={`${styles.feeTitle} ${styles.text}`}>보증금</dt>
                            <dd className={`${styles.price} ${styles.text}`}>{won(room.deposit)}</dd>
                        </dl>
                        <dl>
                            <dt className={`${styles.feeTitle} ${styles.text}`}>월세</dt>
                            <dd className={`${styles.price} ${styles.text}`}>{won(room.monthlyRent)}</dd>
                        </dl>
                        <dl>
                            <dt className={`${styles.feeTitle} ${styles.text}`}>관리비</dt>
                            <dd className={`${styles.price} ${styles.text}`}>{won(room.managementFee)}</dd>
                        </dl>
                        <dl>
                            <dt className={`${styles.feeTitle} ${styles.text}`}>면적</dt>
                            <dd className={`${styles.price} ${styles.text}`}>{room.roomArea}</dd>
                        </dl>
                    </div>
                </div>
            </Link>
        </div>
    );
};

// ---------------- 검색 필터 (사이드바) ----------------
// 슬라이더를 끝(최대값)까지 밀면 "전체" = 제한 없음
const RENT_MAX = 2000000;        // 월세 슬라이더 최대 200만원
const RENT_STEP = 50000;         // 5만원 단위
const DEPOSIT_MAX = 100000000;   // 보증금 슬라이더 최대 1억
const DEPOSIT_STEP = 1000000;    // 100만원 단위

const RoomFilter = ({ filter, onChange }) => {
    // 슬라이더를 움직이는 동안은 화면 숫자만 바꾸고,
    // 손을 멈추고 0.3초 뒤에 실제 검색 (움직일 때마다 요청이 가지 않게)
    const [rent, setRent] = useState(filter.maxRent ?? RENT_MAX);
    const [deposit, setDeposit] = useState(filter.maxDeposit ?? DEPOSIT_MAX);

    useEffect(() => {
        const timer = setTimeout(() => {
            onChange({
                maxRent: rent >= RENT_MAX ? null : rent,
                maxDeposit: deposit >= DEPOSIT_MAX ? null : deposit,
            });
        }, 300);
        return () => clearTimeout(timer);
    }, [rent, deposit]);

    const percent = (value, max) => `${(value / max) * 100}%`;

    return (
        <aside className={styles.sidebar}>
            <h5 className={styles.sidebarTitle}>검색필터</h5>

            <div className={styles.filterItem}>
                <div className={styles.filterHead}>
                    <span className={styles.filterLabel}>월세(원)</span>
                </div>
                <input
                    type="range"
                    className={styles.range}
                    min={0} max={RENT_MAX} step={RENT_STEP}
                    value={rent}
                    style={{ '--fill': percent(rent, RENT_MAX) }}
                    onChange={e => setRent(Number(e.target.value))}
                />
                <div className={styles.rangeMax}>{`${rent.toLocaleString()} 이하`}</div>
            </div>

            <div className={styles.filterItem}>
                <div className={styles.filterHead}>
                    <span className={styles.filterLabel}>보증금(원)</span>
                </div>
                <input
                    type="range"
                    className={styles.range}
                    min={0} max={DEPOSIT_MAX} step={DEPOSIT_STEP}
                    value={deposit}
                    style={{ '--fill': percent(deposit, DEPOSIT_MAX) }}
                    onChange={e => setDeposit(Number(e.target.value))}
                />
                <div className={styles.rangeMax}>{`${deposit.toLocaleString()} 이하`}</div>
            </div>

            <div className={styles.filterItem}>
                <span className={styles.filterLabel}>방 상태</span><br></br>
                <label className={styles.check}>
                    <input
                        type="checkbox"
                        checked={filter.vacantOnly}
                        onChange={e => onChange({ vacantOnly: e.target.checked })}
                    />
                    공실
                </label>
            </div>
        </aside>
    );
};

// ---------------- 페이지네이션 ----------------
const Pagination = ({ page, totalPages, onChange }) => (
    <nav aria-label="Page navigation">
        <ul className={styles.pagination}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <li key={p} className={p === page ? styles.active : ''}>
                    <button type="button" className={styles.pagebtn} onClick={() => onChange(p)}>{p}</button>
                </li>
            ))}
        </ul>
    </nav>
);

// ---------------- 페이지 ----------------
const RoomList = () => {
    const { buildingId } = useParams();

    const [buildingName, setBuildingName] = useState('');
    const [rooms, setRooms] = useState([]);
    const [totalPages, setTotalPages] = useState(0);
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState({ vacantOnly: false, maxRent: null, maxDeposit: null });
    const [loading, setLoading] = useState(true);
    const savedScroll = useRef(null);   // 페이지 버튼 누를 때의 스크롤 위치

    // 상단 건물 이름
    useEffect(() => {
        axios.get(`/api/housing/buildings/${buildingId}`)
            .then(({ data }) => setBuildingName(data.buildingName))
            .catch(e => alert(e.response?.data?.message ?? '건물 정보를 불러오지 못했습니다.'));
        }, [buildingId]);

    // 방 목록 (4개씩, 필터·페이지가 바뀔 때마다 다시 조회)
    useEffect(() => {
    setLoading(true);
    axios.get(`/api/housing/buildings/${buildingId}/rooms`, {
        params: {
            page,
            vacantOnly: filter.vacantOnly,
            maxRent: filter.maxRent,         // null이면 axios가 알아서 빼고 보냄
            maxDeposit: filter.maxDeposit,
        },
    })
        .then(({ data }) => {
            setRooms(data.content);
            setTotalPages(data.totalPages);
        })
        .catch(e => alert(e.response?.data?.message ?? '방 목록을 불러오지 못했습니다.'))
        .finally(() => setLoading(false));
    }, [buildingId, page, filter]);

    // 새 목록이 그려진 직후 원래 스크롤 위치로 되돌림
    useEffect(() => {
        if (savedScroll.current === null) return;
        window.scrollTo(0, savedScroll.current);
        savedScroll.current = null;
    }, [rooms]);

    // 페이지 이동: 지금 스크롤 위치를 기억해 두고 이동
    const goPage = (p) => {
        savedScroll.current = window.scrollY;
        setPage(p);
    };

    // 필터를 바꾸면 1페이지부터 다시 (값이 그대로면 아무것도 하지 않음)
    const changeFilter = (changed) => {
        setFilter(prev => {
            const next = { ...prev, ...changed };
            const same = Object.keys(next).every(key => next[key] === prev[key]);
            return same ? prev : next;
        });
        setPage(1);
    };

    return (
        <>
            <PageTitle title={`Trustay - ${buildingName || '매물 정보'}`} />

            <main className="body-bg">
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

                <Breadcrumb pageTitle='매물 정보' pageName='매물 정보' />
                <p className={styles.region}>&gt; {buildingName}</p>
                <div className={styles.roomwrap}>
                    <div className={styles.list}>
                        {/* 건물 이름 */}
                        <div className={styles.content}>
                            {/* 방 목록 */}
                            {loading && rooms.length === 0 ? (
                                    <p>불러오는 중...</p>
                                ) : rooms.length === 0 ? (
                                    <p>조건에 맞는 방이 없습니다.</p>
                                ) : (
                                    rooms.map(room => (
                                        <RoomCard buildingId={buildingId} room={room} key={room.roomId} />
                                    ))
                                )}
                        </div>
                        {/* 페이지네이션 */}
                            {totalPages > 0 && (
                                <Pagination page={page} totalPages={totalPages} onChange={goPage} />
                            )}
                    </div>
                    {/* 검색 필터 */}
                    <RoomFilter filter={filter} onChange={changeFilter} />
                    </div>
                <Footer />
            </main>
        </>
    );
};

export default RoomList;