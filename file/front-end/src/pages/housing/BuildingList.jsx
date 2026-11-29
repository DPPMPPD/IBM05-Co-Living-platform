import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../../common/Header';
import Footer from '../../common/Footer';
import Breadcrumb from '../../common/Breadcrumb';
import PageTitle from '../../common/PageTitle';
import styles from './BuildingList.module.css';
import axios from 'axios';

// 사용자 건물 목록 페이지 (/housing/buildings?region=서울&page=1)
// 페이지 틀 + 지역 표시 + 건물 카드 + 페이지네이션을 한 파일에 모음

const NO_IMAGE = '/assets/images/thumbs/property-1.png';   // 사진이 없을 때

// 백엔드가 준 이미지 주소(http://localhost:8080/api/housing/images/...)를
// 현재 사이트 기준 경로(/api/housing/images/...)로 바꿔서 Vite 프록시를 타게 함
const toImageSrc = (url) => {
    if (!url) return NO_IMAGE;
    try { return new URL(url).pathname; } catch { return url; }
};

// ---------------- 건물 카드 1개 ----------------
const BuildingCard = ({ building }) => {
    const roomsURL = `/housing/buildings/${building.buildingId}/rooms`;

    return (
        <div className={styles.item}>
            <Link to={roomsURL} className={styles.link}>
                <div className={styles.thumb}>
                    <div
                        className={styles.image}
                        style={{ backgroundImage: `url("${toImageSrc(building.thumbUrl)}")` }}
                        role="img"
                        aria-label={building.buildingName}
                    />
                </div>
                {building.vacantCount != null && (
                    <span className={styles.status}>공실 {building.vacantCount}</span>
                )}
                <div className={styles.textwrap}>
                    <p className={`${styles.name} ${styles.text}`}>{building.buildingName}</p>    
                    <p className={`${styles.address} ${styles.text}`}>{building.address}</p>
                    <p className={`${styles.date} ${styles.text}`}>준공일: {building.buildDate}</p>
                </div>           
            </Link>
        </div>
    );
};

// ---------------- 페이지네이션 ----------------
const Pagination = ({ page, totalPages, onChange }) => (
    <nav aria-label="Page navigation">
        <ul className={styles.pagination}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <li key={p} className={`${page} ${p === page ? `${styles.active}` : ''}`}>
                    <button type="button" className={styles.pagebtn} onClick={() => onChange(p)}>{p}</button>
                </li>
            ))}
        </ul>
    </nav>
);

// ---------------- 페이지 ----------------
const BuildingList = () => {

    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const region = searchParams.get('region') ?? '';
    const page = Number(searchParams.get('page') ?? 1);

    const [buildings, setBuildings] = useState([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const savedScroll = useRef(null);   // 페이지 버튼 누를 때의 스크롤 위치

    // 지역·페이지가 바뀔 때마다 건물 목록 조회 (6개씩)
    useEffect(() => {
    if (!region || region === 'All') {
            alert('지역을 선택해 주세요.');
            navigate('/', { replace: true });
            return;
        }

        setLoading(true);
        axios.get('/api/housing/buildings', { params: { region, page } })
            .then(({ data }) => {
                setBuildings(data.content);
                setTotalPages(data.totalPages);
            })
            .catch(e => alert(e.response?.data?.message ?? '목록을 불러오지 못했습니다.'))
            .finally(() => setLoading(false));
    }, [region, page]);

    // 새 목록이 그려진 직후 원래 스크롤 위치로 되돌림
    useEffect(() => {
        if (savedScroll.current === null) return;
        window.scrollTo(0, savedScroll.current);
        savedScroll.current = null;
    }, [buildings]);

    // 페이지 이동: 지금 스크롤 위치를 기억해 두고 주소의 page만 변경
    const goPage = (p) => {
        savedScroll.current = window.scrollY;
        setSearchParams({ region, page: p });
    };

    return (
        <>
            <PageTitle title="Trustay - 매물 정보" />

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

                <Breadcrumb pageTitle="매물 정보" pageName="매물 정보" />
                <div className={styles.list}>
                    {/* 선택한 지역 */}
                    <p className={styles.region}>&gt; {region}</p>

                    <div className={styles.wrap}>
                        {loading && buildings.length === 0 ? (
                            <p>불러오는 중...</p>
                        ) : buildings.length === 0 ? (
                            <p>{region}에 등록된 매물이 없습니다.</p>
                        ) : (
                            buildings.map(building => (
                            
                                <BuildingCard building={building} key={building.buildingId}/>

                            ))
                        )}
                    </div>

                    {/* 페이지네이션 */}
                    {totalPages > 0 && (
                        <Pagination page={page} totalPages={totalPages} onChange={goPage} />
                    )}
                </div>
                <Footer />
            </main>
        </>
    );
};

export default BuildingList;
