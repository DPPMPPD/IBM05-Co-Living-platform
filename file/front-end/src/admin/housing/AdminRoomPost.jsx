import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styles from './AdminBuildingDetail.module.css';

// 옵션 체크박스 목록 (DB에는 "냉장고, 에어컨"처럼 쉼표로 저장)
const OPTIONS = ['냉장고', '세탁기', '침대', '에어컨', '풀옵션'];

// 처음 빈 값
const EMPTY_FORM = {
    buildingId: '', roomNumber: '', detailAddress: '',
    deposit: '', monthlyRent: '', managementFee: '',
    roomArea: '', description: '',
};

const AdminRoomPost = () => {

    const navigate = useNavigate();
    const [form, setForm] = useState(EMPTY_FORM);       // 입력한 방 값
    const [options, setOptions] = useState([]);         // 체크한 옵션
    const [images, setImages] = useState([]);           // 고른 사진들
    const [buildings, setBuildings] = useState([]);     // select에 넣을 전체 건물

    // 고른 건물 (지역 표시용)
    const selectedBuilding = buildings.find(b => String(b.buildingId) === String(form.buildingId));

    // 페이지가 열릴 때 전체 건물 불러오기 (API가 13개씩 주므로 마지막 페이지까지 반복)
    useEffect(() => {
        const loadAllBuildings = async () => {
            try {
                const first = await axios.get('/api/housing/admin/buildings', { params: { page: 1 } });
                const rest = await Promise.all(
                    Array.from({ length: Math.max(first.data.totalPages - 1, 0) }, (_, i) =>
                        axios.get('/api/housing/admin/buildings', { params: { page: i + 2 } }))
                );
                setBuildings([...first.data.content, ...rest.flatMap(r => r.data.content)]);
            } catch (e) {
                alert(e.response?.data?.message ?? '건물 목록을 불러오지 못했습니다.');
            }
        };
        loadAllBuildings();
    }, []);

    // 글자·숫자 입력
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    // 옵션 체크
    const toggleOption = (option, checked) => {
        setOptions(prev => checked ? [...prev, option] : prev.filter(o => o !== option));
    };

    // 사진 선택 (여러 장)
    const handleImagesChange = (e) => {
        setImages(Array.from(e.target.files));
        e.target.value = '';      // 같은 사진을 다시 골라도 선택되게
    };

    // 완료(등록): 글자 값 + 사진(선택)을 multipart로 전송
    const handleSubmit = async () => {
        if (!form.buildingId) {
            alert('건물을 선택해 주세요.');
            return;
        }
        if (!form.roomNumber.trim() || !form.roomArea.trim()) {
            alert('방번호와 면적을 입력해 주세요.');
            return;
        }
        if ([form.deposit, form.monthlyRent, form.managementFee].some(v => v === '' || Number(v) < 0)) {
            alert('보증금, 월세, 관리비를 0 이상으로 입력해 주세요.');
            return;
        }

        // 이름은 백엔드 RoomSaveReqDTO 필드, @RequestPart("images")와 같아야 함
        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => formData.append(key, String(value).trim()));
        formData.append('roomOptions', options.join(', '));
        images.forEach(file => formData.append('images', file));

        try {
            await axios.post('/api/housing/admin/rooms', formData);
            alert('등록되었습니다.');
            navigate('/admin/housing/rooms');      // 방 목록으로
        } catch (e) {
            alert(e.response?.data?.message ?? '등록에 실패했습니다.');
        }
    };

    const Cols = () => (
        <colgroup>
            <col className={styles.thCol} />
            <col />
            <col className={styles.thCol} />
            <col />
            <col className={styles.thCol} />
            <col />
        </colgroup>
    );

    return (
        <>
            {/* ---------- 방 기본 정보 ---------- */}
            <div className={styles.titlewrap}>
                <p className={styles.title}>방 기본 정보</p>
                <button type="button" onClick={handleSubmit}>등록</button>
            </div>
            <table className={styles.b_form}>
                <Cols />
                <tbody>
                    <tr>
                        <th>건물 이름</th>
                        <td>
                            <select name="buildingId" value={form.buildingId} onChange={handleChange}>
                                <option value="">건물 선택</option>
                                {buildings.map(b => (
                                    <option key={b.buildingId} value={b.buildingId}>
                                        {b.buildingName} ({b.region})
                                    </option>
                                ))}
                            </select>
                        </td>
                        <th>방번호</th>
                        <td colSpan={3}><input type="text" name="roomNumber" id="roomNumber" placeholder="예: 301" value={form.roomNumber} onChange={handleChange} /></td>
                    </tr>
                    <tr>
                        <th>면적</th>
                        <td><input type="text" name="roomArea" id="roomArea" placeholder="예: 14.04~15.28㎡" value={form.roomArea} onChange={handleChange} /></td>
                        <th>옵션</th>
                        <td colSpan={3}>
                            {OPTIONS.map(option => (
                                <label key={option}>
                                    <input
                                        type="checkbox"
                                        checked={options.includes(option)}
                                        onChange={e => toggleOption(option, e.target.checked)}
                                    />
                                    {option}
                                </label>
                            ))}
                        </td>
                    </tr>
                    <tr>
                        <th>지역</th>
                        <td><input type="text" value={selectedBuilding?.region ?? ''} readOnly /></td>
                        <th>상세 주소</th>
                        <td colSpan={3}>
                            <input type="text" name="detailAddress" id="detailAddress" placeholder="예: 10층" value={selectedBuilding?.address} onChange={handleChange} readOnly/>
                        </td>
                    </tr>
                    <tr>
                        <th>사진 파일</th>
                        <td colSpan={5}>
                            {/* 실제 파일 입력칸은 숨기고, label을 버튼처럼 사용 */}
                            <input
                                type="file"
                                id="images"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                onChange={handleImagesChange}
                                hidden
                            />
                            <label htmlFor="images" className={styles.fileBtn}>파일 찾기</label>
                            <span className={styles.fileName}>
                                {images.length > 0 ? images.map(f => f.name).join(', ') : '선택된 파일 없음'}
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* ---------- 가격 정보 ---------- */}
            <p className={styles.title}>가격 정보</p>
            <table className={styles.b_form}>
                <tbody>
                    <tr>
                        <th>보증금</th>
                        <td><input type="number" min={0} name="deposit" id="deposit" value={form.deposit} onChange={handleChange} /></td>
                        <th>월세</th>
                        <td><input type="number" min={0} name="monthlyRent" id="monthlyRent" value={form.monthlyRent} onChange={handleChange} /></td>
                        <th>관리비</th>
                        <td><input type="number" min={0} name="managementFee" id="managementFee" value={form.managementFee} onChange={handleChange} /></td>
                    </tr>
                </tbody>
            </table>

            {/* ---------- 특이사항 ---------- */}
            <p className={styles.title2}>특이사항</p>
            <textarea name="description" id="description" value={form.description} onChange={handleChange} className={styles.textarea} />
        </>
    );
};

export default AdminRoomPost;