// AdminSaleStats.jsx
// 관리자 - 매출 통계 (피그마 ad_sales_stats)
//   위: 매출 현황 / 수납·미수 현황 / 연체 금액 상위 건물
//   아래: 건물 매출 top4 (도넛)
//
// 데이터: GET /api/admin/statistics/revenue?from=2026-10&to=2026-10 (이미 있는 백엔드 API) → 건물 1개 = 1줄
//   rentRevenue(월세 매출) · maintenanceRevenue(관리비 매출) · totalRevenue(총매출) = 납부 완료된 금액
//   unpaidAmount(미납) · overdueAmount(연체) = 아직 못 받은 금액
// 차트 라이브러리 없이 SVG 원 두 개로 도넛을 그림 (회색 원 위에 보라 원을 비율만큼만 그림)
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import stats from './AdminSaleStats.module.css';
import styles from '../AdminLayout.module.css';

// 색 (피그마): 보라 = 이 건물 매출, 회색 = 나머지 건물 매출, 빨강 = 연체
const COLOR = { main: '#9B8EC7', rest: '#9E9E9E', overdue: '#E60012' };

// 572800000 → '5억 7,280만원' (만원 아래는 반올림, 1만원보다 작으면 '3,000원')
const money = (n) => {
    const v = Math.round(Number(n) || 0);
    if (v !== 0 && Math.abs(v) < 10000) return `${v.toLocaleString()}원`;
    const man = Math.round(v / 10000);
    const eok = Math.floor(man / 10000);
    const rest = man % 10000;
    if (eok > 0) return rest > 0 ? `${eok}억 ${rest.toLocaleString()}만원` : `${eok}억원`;
    return `${man.toLocaleString()}만원`;
};

// 91.94 → '91.9%' / 계산할 수 없으면 '-'
const percent = (v) => (v === null || v === undefined ? '-' : `${v.toFixed(1)}%`);

// { year: 2026, month: 10 } → '2026-10' (서버에 보내는 모양)
const toYm = ({ year, month }) => `${year}-${String(month).padStart(2, '0')}`;

// 도넛 차트: 전체 매출 중 이 건물 매출이 차지하는 비중
// - 회색 원 = 전체 매출(모든 건물 합계), 보라 = 이 건물 매출 (12시 방향부터 시계 방향)
// - 가운데 = 비중(%) / 전체 매출이 0원인 달은 전부 회색 + '매출 없음'
// 금액 최대값(max)은 없음: 그 달 전체 매출을 100%로 보고 비율로만 그림
const Donut = ({ value, total, size = 151 }) => {
    const r = 39;
    const round = 2 * Math.PI * r;                          // 원 둘레
    const len = total > 0 ? (value / total) * round : 0;    // 보라색 길이
    const share = total > 0 ? (value / total) * 100 : null; // 매출 비중
    return (
        <div className={stats.donut} style={{ width: size, height: size }}>
            <svg viewBox="0 0 100 100" width={size} height={size}>
                <circle cx="50" cy="50" r={r} fill="none" stroke={COLOR.rest} strokeWidth="22" />
                {len > 0 && (
                    <circle cx="50" cy="50" r={r} fill="none" stroke={COLOR.main} strokeWidth="22"
                            strokeDasharray={`${len} ${round - len}`} transform="rotate(-90 50 50)" />
                )}
            </svg>
            {/* 가운데 글자 (도넛 위에 겹침) */}
            <div className={stats.donutCenter}>
                {share === null
                    ? <span className={stats.donutLabel}>매출 없음</span>
                    : <>
                        <span className={stats.donutLabel}>매출 비중</span>
                        <span className={stats.donutValue}>{percent(share)}</span>
                      </>}
            </div>
        </div>
    );
};

const AdminSaleStats = () => {
    const now = new Date();
    const thisMonth = { year: now.getFullYear(), month: now.getMonth() + 1 };

    const [ym, setYm] = useState(thisMonth);    // 조회하는 달
    const [rows, setRows] = useState([]);       // 건물별 매출 (서버 응답)
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 달이 바뀔 때마다 그 달의 건물별 매출을 1번 불러옴
    // ignore: 달을 빠르게 넘길 때 늦게 온 이전 달 응답이 화면을 덮지 않게 함
    useEffect(() => {
        let ignore = false;
        setLoading(true);
        setError('');
        axios.get('/api/admin/statistics/revenue', { params: { from: toYm(ym), to: toYm(ym) } })
            .then(res => { if (!ignore) setRows(res.data); })
            .catch(err => {
                if (ignore) return;
                setRows([]);
                setError(err.response?.data?.message || '매출 통계를 불러오지 못했습니다.');
            })
            .finally(() => { if (!ignore) setLoading(false); });
        return () => { ignore = true; };
    }, [ym.year, ym.month]);

    // 이전 달 / 다음 달 (다음 달은 이번 달까지만)
    const isThisMonth = ym.year === thisMonth.year && ym.month === thisMonth.month;
    const prevMonth = () => setYm(v => (v.month === 1 ? { year: v.year - 1, month: 12 } : { year: v.year, month: v.month - 1 }));
    const nextMonth = () => setYm(v => (v.month === 12 ? { year: v.year + 1, month: 1 } : { year: v.year, month: v.month + 1 }));

    // 건물 1개 = 계산이 끝난 1줄
    const buildings = rows.map(r => {
        const paid = Number(r.totalRevenue) || 0;
        const unpaid = Number(r.unpaidAmount) || 0;
        const overdue = Number(r.overdueAmount) || 0;
        return {
            id: r.buildingId,
            name: r.buildingName || `건물 ${r.buildingId}`,
            rent: Number(r.rentRevenue) || 0,
            fee: Number(r.maintenanceRevenue) || 0,
            paid, unpaid, overdue,
            billed: paid + unpaid + overdue,   // 그 달에 청구한 전체 금액
            region: r.region,
        };
    });

    // 전체 합계 (수납률 = 수납 ÷ 청구)
    const sum = (key) => buildings.reduce((total, b) => total + b[key], 0);
    const total = { rent: sum('rent'), fee: sum('fee'), paid: sum('paid'), unpaid: sum('unpaid'), overdue: sum('overdue'), billed: sum('billed') };
    const totalRate = total.billed > 0 ? (total.paid / total.billed) * 100 : null;

    // 연체 금액 상위 4개 건물 (연체가 있는 건물만) - 막대 길이는 1위 대비 비율
    const overdueTop = [...buildings].filter(b => b.overdue > 0).sort((a, b) => b.overdue - a.overdue).slice(0, 4);
    const maxOverdue = Math.max(1, ...overdueTop.map(b => b.overdue));

    // 건물 매출(수납) 상위 4개 - 도넛: 보라 = 이 건물 매출, 회색 = 나머지 건물 매출 (전체 = 모든 건물 총매출 합계)
    const revenueTop = [...buildings].sort((a, b) => b.paid - a.paid).slice(0, 4);

    const monthText = `${ym.year}년 ${ym.month}월`;

    return (
        <div className={stats.reset}>
                {/* 제목 + 달 이동 */}
                <div className={stats.titleRow}>
                    <h2 className={`${styles.pageTitle} ${stats.title}`}>주거시설 매출</h2>
                    <div className={stats.monthBox}>
                        <button type="button" className={stats.monthBtn} onClick={prevMonth} aria-label="이전 달">‹</button>
                        <span className={stats.monthText}>{monthText}</span>
                        <button type="button" className={stats.monthBtn} onClick={nextMonth}  aria-label="다음 달">›</button>
                    </div>
                </div>

                {error && <p className={stats.message}>{error}</p>}

                {/* 위쪽 카드 3개 */}
                <div className={stats.cardRow}>
                    {/* 1. 매출 현황 */}
                    <div className={stats.card}>
                        <p className={stats.cardTitle}>매출 현황</p>
                        <p className={stats.cardSub}>{monthText} 전체 건물</p>
                        <div className={stats.line}>
                            <span className={stats.label}>월세 매출</span>
                            <span className={stats.point}>{money(total.rent)}</span>
                        </div>
                        <div className={stats.line}>
                            <span className={stats.label}>관리비 매출</span>
                            <span className={stats.point}>{money(total.fee)}</span>
                        </div>
                        <div className={`${stats.line} ${stats.lineLast}`}>
                            <span className={stats.strong}>총매출</span>
                            <span className={stats.strongValue}>{money(total.paid)}</span>
                        </div>
                    </div>

                    {/* 2. 수납 / 미수 현황 */}
                    <div className={stats.card}>
                        <p className={stats.cardTitle}>수납 / 미수 현황</p>
                        <div className={stats.line}>
                            <span className={stats.label}>수납금액</span>
                            <span className={stats.point}>{money(total.paid)}</span>
                        </div>
                        <div className={stats.line}>
                            <span className={stats.label}>미납금액</span>
                            <span className={stats.point}>{money(total.unpaid)}</span>
                        </div>
                        <div className={stats.line}>
                            <span className={stats.label}>연체금액</span>
                            <span className={stats.point}>{money(total.overdue)}</span>
                        </div>
                        <div className={`${stats.line} ${stats.lineLast}`}>
                            <span className={stats.strong}>수납률</span>
                            <span className={stats.strongValue}>{percent(totalRate)}</span>
                        </div>
                    </div>

                    {/* 3. 연체 금액 상위 건물 */}
                    <div className={stats.card}>
                        <p className={stats.cardTitle}>연체 금액 상위 건물</p>
                        {!loading && overdueTop.length === 0 && <p className={stats.empty}>연체 금액이 없습니다.</p>}
                        {overdueTop.map((b, i) => (
                            <div key={b.id} className={stats.rank}>
                                <div className={stats.rankText}>
                                    <span>{i + 1}. {b.region ? `${b.name} · ${b.region}` : b.name}</span>
                                    <span>{money(b.overdue)}</span>
                                </div>
                                <div className={stats.track}>
                                    <div className={stats.bar} style={{ width: `${(b.overdue / maxOverdue) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 건물 매출 top4 (위 카드와 간격을 더 두려고 section으로 묶음) */}
                <div className={stats.section}>
                <h3 className={stats.subTitle}>건물 매출 top4</h3>
                {!loading && revenueTop.length === 0 && <p className={stats.empty}>이 달의 청구 내역이 없습니다.</p>}
                <div className={stats.donutRow}>
                    {revenueTop.map(b => (
                        <div key={b.id} className={stats.donutCard}>
                            {/* 건물 이름 · 지역 (지역 값이 없으면 이름만) */}
                            <p className={stats.cardTitle}>{b.region ? `${b.name} · ${b.region}` : b.name}</p>
                            <div className={stats.donutBody}>
                                <Donut value={b.paid} total={total.paid} />
                                <span className={stats.legend}>
                                    <i style={{ background: COLOR.main }} />
                                    {money(b.paid)}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
                </div>
        </div>
    );
};

export default AdminSaleStats;