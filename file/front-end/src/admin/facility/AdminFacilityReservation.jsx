import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import layout from '../AdminLayout.module.css';
import styles from './AdminFacility.module.css';
import { fetchAllFacilities, fetchReservations, forceCancelReservation } from './facilityAdminApi';

const hhmm = (t) => (t ? String(t).slice(0, 5) : '');

// 서버 상태(CONFIRMED/CANCELLED/FORCE_CANCELLED)와 현재 시각으로 화면에 보일 상태를 정한다.
// 완료 / 이용 중 은 서버에 저장하지 않고 시간으로 계산한다.
function displayStatus(r) {
    if (r.status === 'CANCELLED') return { label: '취소됨', cls: styles.stCancel, canCancel: false };
    if (r.status === 'FORCE_CANCELLED') return { label: '강제 취소됨', cls: styles.stCancel, canCancel: false };

    const now = new Date();
    const start = new Date(`${r.reservationDate}T${hhmm(r.startTime)}:00`);
    const end = new Date(`${r.reservationDate}T${hhmm(r.endTime)}:00`);
    if (now >= end) return { label: '완료', cls: styles.stDone, canCancel: false };
    if (now >= start) return { label: '이용 중', cls: styles.stUsing, canCancel: false };
    return { label: '예약 완료', cls: styles.stOk, canCancel: true };   // 강제 취소는 시작 전 예약만
}

export default function AdminFacilityReservation() {
    const [params, setParams] = useSearchParams();
    const facilityId = params.get('facilityId') ?? '';

    const [facilities, setFacilities] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [keyword, setKeyword] = useState('');

    // 시설 선택 목록
    useEffect(() => {
        fetchAllFacilities()
            .then((list) => {
                setFacilities(list);
                // 주소에 시설이 없으면 첫 번째 시설을 선택
                if (!params.get('facilityId') && list.length > 0) {
                    setParams({ facilityId: list[0].id }, { replace: true });
                }
            })
            .catch((e) => alert(e.response?.data?.message ?? '시설 목록을 불러오지 못했습니다.'));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadReservations = async (id) => {
        if (!id) return;
        setLoading(true);
        try {
            setReservations(await fetchReservations(id));
        } catch (e) {
            setReservations([]);
            alert(e.response?.data?.message ?? '예약 정보를 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadReservations(facilityId); }, [facilityId]);

    const facility = facilities.find((f) => f.id === facilityId);

    const rows = useMemo(() => {
        const k = keyword.trim().toLowerCase();
        const sorted = [...reservations].sort((a, b) =>
            `${a.reservationDate} ${a.startTime}`.localeCompare(`${b.reservationDate} ${b.startTime}`)
        );
        if (!k) return sorted;
        return sorted.filter((r) => [r.memberName, r.phone].some((v) => (v ?? '').toLowerCase().includes(k)));
    }, [reservations, keyword]);

    const handleForceCancel = async (r) => {
        // 취소 사유는 예약자에게 알림으로 전달된다. 취소(null)를 누르면 중단, 빈 값은 허용
        const reason = window.prompt('취소 사유를 입력하세요. (200자 이내, 예약자에게 알림으로 전달됩니다)');
        if (reason === null) return;
        if (reason.length > 200) {
            alert('취소 사유는 200자 이내로 입력해 주세요.');
            return;
        }
        try {
            await forceCancelReservation(r.id, reason.trim());
            alert('취소되었습니다.');
            loadReservations(facilityId);
        } catch (e) {
            alert(e.response?.data?.message ?? '강제 취소에 실패했습니다.');
        }
    };

    return (
        <>
            <div className={styles.topbar}>
                <div className={styles.titleBox}>
                    <div className={layout.pageTitle}>{facility ? facility.name : '예약 현황'}</div>
                    <div className={layout.titleDes}>예약 정보</div>
                </div>

                <div className={styles.tools}>
                    <select value={facilityId} onChange={(e) => setParams({ facilityId: e.target.value })}>
                        {facilities.length === 0 && <option value="">시설 없음</option>}
                        {facilities.map((f) => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        value={keyword}
                        placeholder="예약자명 / 연락처"
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </div>
            </div>

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th style={{ width: 60 }}>번호</th>
                        <th>날짜</th>
                        <th>예약자명</th>
                        <th>시작 시간</th>
                        <th>종료 시간</th>
                        <th>연락처</th>
                        <th>상태</th>
                        <th style={{ width: 110 }}>취소</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr><td colSpan={8} className={styles.empty}>불러오는 중입니다.</td></tr>
                    ) : rows.length === 0 ? (
                        <tr><td colSpan={8} className={styles.empty}>예약 내역이 없습니다.</td></tr>
                    ) : (
                        rows.map((r, i) => {
                            const st = displayStatus(r);
                            return (
                                <tr key={r.id}>
                                    <td>{i + 1}</td>
                                    <td>{r.reservationDate}</td>
                                    <td>{r.memberName ?? '-'}</td>
                                    <td>{hhmm(r.startTime)}</td>
                                    <td>{hhmm(r.endTime)}</td>
                                    <td>{r.phone ?? '-'}</td>
                                    <td className={st.cls}>{st.label}</td>
                                    <td>
                                        <button
                                            type="button"
                                            disabled={!st.canCancel}
                                            className={`${styles.btn} ${st.canCancel ? styles.btnPrimary : styles.btnOff}`}
                                            style={{ height: 28, minWidth: 90 }}
                                            onClick={() => handleForceCancel(r)}
                                        >
                                            강제 취소
                                        </button>
                                    </td>
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>
        </>
    );
}
