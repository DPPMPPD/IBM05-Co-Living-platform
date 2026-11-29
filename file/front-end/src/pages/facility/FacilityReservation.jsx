import React, { useCallback, useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import Header from '../../common/Header';
import Footer from '../../common/Footer';
import Breadcrumb from '../../common/Breadcrumb';
import PageTitle from '../../common/PageTitle';
import client, { clearAuth, getToken } from '../../api/client';
import styles from './FacilityReservation.module.css';

// 공용시설 예약 페이지 (/facilities)
// 시설 선택 → 날짜별 슬롯 조회 → 예약, 그리고 내 예약 목록/취소

const todayString = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

const FacilityReservation = () => {
    const [loggedIn, setLoggedIn] = useState(!!getToken());
    const [buildingId, setBuildingId] = useState(null);
    const [noBuilding, setNoBuilding] = useState(false);
    const [facilities, setFacilities] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [date, setDate] = useState(todayString());
    const [slots, setSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [myReservations, setMyReservations] = useState([]);
    const [busy, setBusy] = useState(false);

    // 알림을 통한 이동 -> 완료시 스크롤 다운 location 제거
    const location = useLocation();
    const scrolledKeyRef = useRef(null);

    // 공통 에러 처리: 401이면 로그인 만료로 보고 로그인 안내를 보여 준다
    const handleError = useCallback((err, fallback) => {
        if (err.response?.status === 401) {
            clearAuth();
            setLoggedIn(false);
            toast.error('로그인이 만료되었어요. 다시 로그인해 주세요.', { theme: 'colored' });
            return;
        }
        toast.error(err.response?.data?.message || fallback, { theme: 'colored' });
    }, []);

    const loadMyReservations = useCallback(async () => {
        try {
            const res = await client.get('/api/community/facilities/me');
            setMyReservations(res.data);
        } catch (err) {
            handleError(err, '내 예약을 불러오지 못했어요.');
        }
    }, [handleError]);

    const loadSlots = useCallback(async (facilityId, targetDate) => {
        if (!facilityId || !targetDate) return;
        setSlotsLoading(true);
        try {
            const res = await client.get(`/api/community/facilities/${facilityId}/availability`, {
                params: { date: targetDate },
            });
            setSlots(res.data);
        } catch (err) {
            setSlots([]);
            handleError(err, '예약 가능 시간을 불러오지 못했어요.');
        } finally {
            setSlotsLoading(false);
        }
    }, [handleError]);

    // 1) 내 건물 → 시설 목록 + 내 예약
    useEffect(() => {
        if (!loggedIn) return;
        let cancelled = false;
        (async () => {
            try {
                const me = await client.get('/api/members/me');
                if (cancelled) return;
                const bid = me.data.buildingId;
                if (bid == null) {
                    setNoBuilding(true);
                    return;
                }
                setBuildingId(bid);
                const list = await client.get('/api/community/facilities', { params: { buildingId: bid } });
                if (cancelled) return;
                setFacilities(list.data);
                if (list.data.length > 0) setSelectedId(list.data[0].id);
            } catch (err) {
                handleError(err, '시설 정보를 불러오지 못했어요.');
            }
        })();
        loadMyReservations();
        return () => { cancelled = true; };
    }, [loggedIn, handleError, loadMyReservations]);

    // 2) 시설이나 날짜가 바뀌면 슬롯 조회
    useEffect(() => {
        if (loggedIn && selectedId) loadSlots(selectedId, date);
    }, [loggedIn, selectedId, date, loadSlots]);

    // 알림을 통한 직접 이동시 자동 영역 이동
    useEffect(() => {
        const scrollTo = location.state?.scrollTo;

        if (!scrollTo || !loggedIn || noBuilding) return;
        if (buildingId == null || slotsLoading) return;

        // 시설이 존재하면 슬롯 조회 완료까지 대기
        if (facilities.length > 0 && !selectedId) return;

        // 동일한 이동 요청은 중복 실행 방지
        if (scrolledKeyRef.current === location.key) return;

        const timer = setTimeout(() => {
            const element = document.getElementById(scrollTo);

            if (!element) return;

            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            scrolledKeyRef.current = location.key;

            // React Router의 재이동 없이 브라우저 state만 수정
            const historyState = window.history.state;

            if (historyState?.usr) {
                const { scrollTo: _, ...remainingState } = historyState.usr;

                window.history.replaceState(
                    {
                        ...historyState,
                        usr: remainingState
                    },
                    '',
                    window.location.href
                );
            }

        }, 300);

        return () => clearTimeout(timer);

    }, [
        location.key,
        loggedIn,
        noBuilding,
        buildingId,
        facilities,
        selectedId,
        myReservations,
        slotsLoading
    ]);

    const selectedFacility = facilities.find((f) => f.id === selectedId);
    const facilityName = (id) => facilities.find((f) => f.id === id)?.name || '공용시설';

    const reserve = async (slot) => {
        if (busy) return;
        if (!window.confirm(`${date} ${slot.startTime} ~ ${slot.endTime}\n${selectedFacility?.name} 예약할까요?`)) return;
        setBusy(true);
        try {
            await client.post(`/api/community/facilities/${selectedId}/reservations`, {
                reservationDate: date,
                startTime: slot.startTime,
            });
            toast.success('예약이 완료되었어요!', { theme: 'colored' });
            await Promise.all([loadSlots(selectedId, date), loadMyReservations()]);
        } catch (err) {
            handleError(err, '예약하지 못했어요.');
            loadSlots(selectedId, date);   // 다른 사람이 먼저 예약했을 수 있으니 새로고침
        } finally {
            setBusy(false);
        }
    };

    const cancel = async (reservation) => {
        if (busy) return;
        if (!window.confirm(`${reservation.reservationDate} ${reservation.startTime} 예약을 취소할까요?`)) return;
        setBusy(true);
        try {
            await client.patch(`/api/community/facilities/${reservation.id}/cancel`);
            toast.success('예약이 취소되었어요.', { theme: 'colored' });
            await Promise.all([loadSlots(selectedId, date), loadMyReservations()]);
        } catch (err) {
            handleError(err, '예약을 취소하지 못했어요.');
        } finally {
            setBusy(false);
        }
    };

    const renderBody = () => {
        if (!loggedIn) {
            return (
                <div className={styles.notice}>
                    <p>공용시설 예약은 로그인이 필요해요.</p>
                    <Link to="/login" className={styles.primaryLink}>로그인하러 가기</Link>
                </div>
            );
        }
        if (noBuilding) {
            return (
                <div className={styles.notice}>
                    <p>소속 건물 정보가 없어서 공용시설을 조회할 수 없어요.<br />공용시설은 입주민만 이용할 수 있어요.</p>
                </div>
            );
        }
        return (
            <>
                <section className={styles.panel}>
                    <h3 className={styles.panelTitle}>1. 시설 선택</h3>
                    {facilities.length === 0 ? (
                        <p className={styles.empty}>등록된 공용시설이 없어요.</p>
                    ) : (
                        <div className={styles.facilityGrid}>
                            {facilities.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    className={`${styles.facilityCard} ${f.id === selectedId ? styles.facilityActive : ''}`}
                                    onClick={() => setSelectedId(f.id)}
                                >
                                    <span className={styles.facilityName}>{f.name}</span>
                                    <span className={styles.facilityTime}>운영 {f.operatingStartTime} ~ {f.operatingEndTime}</span>
                                    <span className={styles.facilityDesc}>{f.description}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                <section className={styles.panel}>
                    <h3 className={styles.panelTitle}>2. 날짜와 시간 선택</h3>
                    <div className={styles.dateRow}>
                        <label htmlFor="reserve-date">날짜</label>
                        <input
                            id="reserve-date"
                            type="date"
                            className={styles.dateInput}
                            value={date}
                            min={todayString()}
                            onChange={(e) => e.target.value && setDate(e.target.value)}
                        />
                        {selectedFacility && <span className={styles.selectedName}>{selectedFacility.name}</span>}
                    </div>
                    {slotsLoading ? (
                        <p className={styles.empty}>불러오는 중...</p>
                    ) : slots.length === 0 ? (
                        <p className={styles.empty}>예약 가능한 시간대가 없어요.</p>
                    ) : (
                        <div className={styles.slotGrid}>
                            {slots.map((s) => (
                                <button
                                    key={s.startTime}
                                    type="button"
                                    className={styles.slot}
                                    disabled={!s.available || busy}
                                    onClick={() => reserve(s)}
                                >
                                    <span>{s.startTime} ~ {s.endTime}</span>
                                    <small>{s.available ? '예약 가능' : '예약 불가'}</small>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
                {/* 알림을 통한 직접이동 */}
                <section className={styles.panel} id="my-reservation">
                    <h3 className={styles.panelTitle}>내 예약</h3>
                    {myReservations.length === 0 ? (
                        <p className={styles.empty}>예정된 예약이 없어요.</p>
                    ) : (
                        <ul className={styles.reservationList}>
                            {myReservations.map((r) => (
                                <li key={r.id} className={styles.reservationItem}>
                                    <div>
                                        <strong>{facilityName(r.facilityId)}</strong>
                                        <span className={styles.reservationWhen}>{r.reservationDate} {r.startTime} ~ {r.endTime}</span>
                                    </div>
                                    <button type="button" className={styles.cancelBtn} disabled={busy} onClick={() => cancel(r)}>
                                        예약 취소
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </>
        );
    };

    return (
        <>
            <PageTitle title="Trustay - 공용시설 예약" />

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

                <Breadcrumb pageTitle="공용시설 예약" pageName="공용시설 예약" />
                <ToastContainer />

                <div className={styles.wrap}>
                    {renderBody()}
                </div>

                <Footer />
            </main>
        </>
    );
};

export default FacilityReservation;
