import client from '../../api/client';

const BASE = '/api/community/facilities';

// ── 건물 목록 (지역/상세 주소를 시설에 붙이기 위해 사용) ─────────────
// housing 서비스의 관리자 건물 목록은 페이지 단위라서 마지막 페이지까지 모은다.
export async function fetchAllBuildings() {
    const all = [];
    let page = 1;
    let totalPages = 1;
    do {
        const { data } = await client.get('/api/housing/admin/buildings', { params: { page } });
        all.push(...(data.content ?? []));
        totalPages = data.totalPages ?? 1;
        page += 1;
    } while (page <= totalPages && page <= 20);   // 안전장치: 최대 20페이지
    return all;
}

// ── 시설 ───────────────────────────────────────────────────────
// [있음] GET /api/community/facilities/admin  → 모든 건물의 시설 (관리자만, X-MEMBER-ROLE=ADMIN)
// 시설에는 buildingId만 있어서, 건물 목록을 한 번 가져와 이름/지역/주소를 붙여 준다.
export async function fetchAllFacilities() {
    const [{ data }, buildings] = await Promise.all([
        client.get(`${BASE}/admin`),
        fetchAllBuildings(),
    ]);

    const byId = new Map(buildings.map((b) => [Number(b.buildingId), b]));
    return (data ?? []).map((f) => {
        const b = byId.get(Number(f.buildingId));
        return {
            ...f,
            buildingName: b?.buildingName,
            region: b?.region,
            address: b?.address,
        };
    });
}

// [있음] POST /api/community/facilities
export const createFacility = (payload) => client.post(BASE, payload);

// [새로 필요] PUT /api/community/facilities/{facilityId}
export const updateFacility = (facilityId, payload) => client.put(`${BASE}/${facilityId}`, payload);

// [새로 필요] DELETE /api/community/facilities/{facilityId}
export const deleteFacility = (facilityId) => client.delete(`${BASE}/${facilityId}`);

// ── 예약 ───────────────────────────────────────────────────────
// [새로 필요] GET /api/community/facilities/{facilityId}/reservations
//   응답 항목: id, reservationDate, startTime, endTime, status, memberName, phone
export const fetchReservations = (facilityId) =>
    client.get(`${BASE}/${facilityId}/reservations`).then((r) => r.data ?? []);

// [새로 필요] PATCH /api/community/facilities/reservations/{reservationId}/force-cancel
//   body: { cancelReason }  (선택, 200자 이내)
export const forceCancelReservation = (reservationId, cancelReason) =>
    client.patch(`${BASE}/reservations/${reservationId}/force-cancel`, { cancelReason: cancelReason || null });
