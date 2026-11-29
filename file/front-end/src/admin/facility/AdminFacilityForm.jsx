import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import layout from '../AdminLayout.module.css';
import styles from './AdminFacility.module.css';
import { fetchAllBuildings, fetchAllFacilities, createFacility, updateFacility } from './facilityAdminApi';

// 백엔드 검증이 "HH:00" 형식(정각)만 받으므로 선택 목록으로 제한한다.
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

const EMPTY = {
    name: '',
    description: '',
    buildingId: '',
    operatingStartTime: '10:00',
    operatingEndTime: '18:00',
};

// 주소가 /admin/facilities/new 이면 등록, /admin/facilities/:facilityId 이면 상세(수정 가능)
export default function AdminFacilityForm() {
    const { facilityId } = useParams();
    const isCreate = !facilityId;
    const navigate = useNavigate();

    const [form, setForm] = useState(isCreate ? EMPTY : null);
    const [origin, setOrigin] = useState(null);            // 수정 취소 시 되돌릴 값
    const [buildings, setBuildings] = useState([]);        // 등록 화면의 건물 선택용
    const [editing, setEditing] = useState(isCreate);      // 등록 화면은 처음부터 입력 상태

    // 등록·수정 중에는 건물을 고를 수 있어야 하므로 건물 목록을 불러온다
    useEffect(() => {
        if (!editing || buildings.length > 0) return;
        fetchAllBuildings()
            .then(setBuildings)
            .catch((e) => alert(e.response?.data?.message ?? '건물 목록을 불러오지 못했습니다.'));
    }, [editing, buildings.length]);

    // 상세: 시설 목록에서 해당 시설을 찾는다 (시설 단건 조회 API가 아직 없음)
    useEffect(() => {
        if (isCreate) return;
        fetchAllFacilities()
            .then((list) => {
                const found = list.find((f) => f.id === facilityId);
                if (!found) {
                    alert('시설 정보를 찾을 수 없습니다.');
                    navigate('/admin/facilities');
                    return;
                }
                setForm(found);
                setOrigin(found);
            })
            .catch((e) => alert(e.response?.data?.message ?? '시설 정보를 불러오지 못했습니다.'));
    }, [facilityId, isCreate, navigate]);

    if (!form) return <p>불러오는 중...</p>;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // 지역/상세 주소는 건물에서 가져온다. 입력 중이면 선택한 건물, 보기 상태면 시설에 붙어 온 값
    const selectedBuilding = buildings.find((b) => String(b.buildingId) === String(form.buildingId));
    const building = editing ? selectedBuilding : form;

    const handleSubmit = async () => {
        if (!form.name?.trim() || !form.description?.trim()) {
            alert('시설 이름과 설명을 입력해 주세요.');
            return;
        }
        if (!form.buildingId) {
            alert('건물을 선택해 주세요.');
            return;
        }
        if (form.operatingStartTime >= form.operatingEndTime) {
            alert('운영 종료 시간은 시작 시간보다 늦어야 합니다.');
            return;
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            buildingId: Number(form.buildingId),
            operatingStartTime: form.operatingStartTime,
            operatingEndTime: form.operatingEndTime,
        };

        try {
            if (isCreate) {
                await createFacility(payload);
                alert('등록되었습니다.');
                navigate('/admin/facilities');
            } else {
                await updateFacility(facilityId, payload);
                alert('수정되었습니다.');
                const updated = {
                    ...form,
                    buildingId: Number(form.buildingId),
                    buildingName: selectedBuilding?.buildingName ?? form.buildingName,
                    region: selectedBuilding?.region ?? form.region,
                    address: selectedBuilding?.address ?? form.address,
                };
                setForm(updated);
                setOrigin(updated);
                setEditing(false);
            }
        } catch (e) {
            alert(e.response?.data?.message ?? (isCreate ? '등록에 실패했습니다.' : '수정에 실패했습니다.'));
        }
    };

    const handleCancelEdit = () => {
        setForm(origin);
        setEditing(false);
    };

    return (
        <>
            <div className={styles.topbar}>
                <div className={styles.titleBox}>
                    <div className={layout.pageTitle}>공용 시설 정보</div>
                    <div className={layout.titleDes}>
                        {isCreate ? '새 공용 시설을 등록합니다.' : '공용 시설 정보를 확인하고 수정합니다.'}
                    </div>
                </div>

                <div className={styles.tools}>
                    {!isCreate && !editing && (
                        <button
                            type="button"
                            className={styles.btn}
                            onClick={() => navigate(`/admin/reservation?facilityId=${facilityId}`)}
                        >
                            예약 현황
                        </button>
                    )}
                    {!isCreate && editing && (
                        <button type="button" className={styles.btn} onClick={handleCancelEdit}>취소</button>
                    )}
                    {isCreate && (
                        <button type="button" className={styles.btn} onClick={() => navigate('/admin/facilities')}>목록</button>
                    )}
                    <button
                        type="button"
                        className={`${styles.btn} ${!editing ? styles.btnPrimary : ''}`}
                        onClick={editing ? handleSubmit : () => setEditing(true)}
                    >
                        {isCreate ? '등록' : editing ? '완료' : '수정'}
                    </button>
                </div>
            </div>

            <table className={styles.form}>
                <tbody>
                    <tr>
                        <th>시설 이름</th>
                        <td>
                            {editing
                                ? <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="예) 우리동네 헬스장" />
                                : form.name}
                        </td>
                        <th>운영 시작 시간</th>
                        <td>
                            {editing ? (
                                <select name="operatingStartTime" value={form.operatingStartTime} onChange={handleChange}>
                                    {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
                                </select>
                            ) : form.operatingStartTime}
                        </td>
                        <th>운영 종료 시간</th>
                        <td>
                            {editing ? (
                                <select name="operatingEndTime" value={form.operatingEndTime} onChange={handleChange}>
                                    {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
                                </select>
                            ) : form.operatingEndTime}
                        </td>
                    </tr>
                    <tr>
                        <th>건물</th>
                        <td>
                            {editing ? (
                                <select name="buildingId" value={form.buildingId} onChange={handleChange}>
                                    <option value="">건물 선택</option>
                                    {buildings.map((b) => (
                                        <option key={b.buildingId} value={b.buildingId}>{b.buildingName}</option>
                                    ))}
                                </select>
                            ) : (
                                form.buildingName ?? '건물 정보 없음'

                            )}
                        </td>
                        <th>지역</th>
                        <td className={styles.readonly}>{building?.region ?? '-'}</td>
                        <th>상세 주소</th>
                        <td className={styles.readonly}>{building?.address ?? '-'}</td>
                    </tr>
                    <tr>
                        <th>설명</th>
                        <td colSpan={5}>
                            {editing
                                ? <textarea name="description" value={form.description} onChange={handleChange} placeholder="시설에 대한 설명을 입력하세요." />
                                : form.description}
                        </td>
                    </tr>
                </tbody>
            </table>

            {!isCreate && editing && (
                <p className={styles.hint}>건물을 바꾸면 지역과 상세 주소도 함께 바뀝니다.</p>
            )}
        </>
    );
}
