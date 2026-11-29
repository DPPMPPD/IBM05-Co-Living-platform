import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import styles from './AdminBuildingDetail.module.css';

// 옵션 체크박스 목록 (DB에는 "냉장고, 에어컨"처럼 쉼표로 저장)
const OPTIONS = ['냉장고', '세탁기', '침대', '에어컨', '풀옵션'];

// "냉장고, 에어컨" → ['냉장고', '에어컨']
const toOptionList = (text) => (text ? text.split(',').map(s => s.trim()).filter(Boolean) : []);

// 사진 주소에서 파일 이름만 꺼냄
const fileNameOf = (url) => (url ? url.split('/').pop() : '');

const AdminRoomDetail = () => {

    const { roomId } = useParams();                     // 주소의 :roomId
    const [form, setForm] = useState(null);             // 화면에 보이고 수정할 방 값
    const [options, setOptions] = useState([]);         // 체크한 옵션
    const [newImages, setNewImages] = useState([]);     // 새로 고른 사진들 (기존 사진 뒤에 추가됨)

    // 방 조회 (처음, 수정 후 다시 조회할 때 같이 씀)
    const loadRoom = () =>
        axios.get(`/api/housing/admin/rooms/${roomId}`)
            .then(({ data }) => {
                setForm(data);
                setOptions(toOptionList(data.roomOptions));
            })
            .catch(e => alert(e.response?.data?.message ?? '방 정보를 불러오지 못했습니다.'));

    useEffect(() => {
        loadRoom();
    }, [roomId]);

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
        setNewImages(Array.from(e.target.files));
        e.target.value = '';      // 같은 사진을 다시 골라도 선택되게
    };

    // 완료(수정): 글자 값 + 새 사진(선택)을 multipart로 전송
    const handleSubmit = async () => {
        if (!String(form.roomNumber ?? '').trim() || !String(form.roomArea ?? '').trim()) {
            alert('방번호와 면적을 입력해 주세요.');
            return;
        }
        if ([form.deposit, form.monthlyRent, form.managementFee].some(v => v === '' || v == null || Number(v) < 0)) {
            alert('보증금, 월세, 관리비를 0 이상으로 입력해 주세요.');
            return;
        }

        // 이름은 백엔드 RoomSaveReqDTO 필드, @RequestPart("images")와 같아야 함
        const formData = new FormData();
        formData.append('buildingId', form.buildingId);
        formData.append('roomNumber', String(form.roomNumber).trim());
        formData.append('detailAddress', form.detailAddress ?? '');
        formData.append('deposit', form.deposit);
        formData.append('monthlyRent', form.monthlyRent);
        formData.append('managementFee', form.managementFee);
        formData.append('roomArea', String(form.roomArea).trim());
        formData.append('roomOptions', options.join(', '));
        formData.append('description', form.description ?? '');
        newImages.forEach(file => formData.append('images', file));   // 새 사진을 골랐을 때만

        try {
            await axios.put(`/api/housing/admin/rooms/${roomId}`, formData);
            alert('수정되었습니다.');
            setNewImages([]);
            loadRoom();           // 저장된 값으로 다시 조회 (추가된 사진 반영)
        } catch (e) {
            alert(e.response?.data?.message ?? '수정에 실패했습니다.');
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

    if (!form) return <p>불러오는 중...</p>;

    return (
        <>
            {/* ---------- 방 기본 정보 ---------- */}
            <div className={styles.titlewrap}>
                <p className={styles.title}>방 기본 정보</p>
                <button type="button" onClick={handleSubmit}>완료</button>
            </div>
            <table className={styles.b_form}>
                <Cols />
                <tbody>
                    <tr>
                        <th>건물 이름</th>
                        <td ><input type="text" value={form.buildingName ?? ''} readOnly /></td>
                        <th>방번호</th>
                        <td colSpan={3}><input type="text" name="roomNumber" id="roomNumber" value={form.roomNumber ?? ''} onChange={handleChange} /></td>
                    </tr>
                    <tr>
                        <th>면적</th>
                        <td><input type="text" name="roomArea" id="roomArea" placeholder="예: 14.04~15.28㎡" value={form.roomArea ?? ''} onChange={handleChange} /></td>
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
                        <td><input type="text" value={form.region ?? ''} readOnly /></td>
                        <th>상세 주소</th>
                        <td colSpan={3}>
                            <input type="text" value={form.address ?? ''} readOnly />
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

                            {/* 새로 고른 사진 이름, 없으면 지금 저장된 사진 이름 */}
                            <span className={styles.fileName}>
                                {newImages.length > 0
                                    ? `${newImages.map(f => f.name).join(', ')} (추가)`
                                    : (form.imageUrls?.map(fileNameOf).join(', ') || '등록된 사진 없음')}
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
                        <td><input type="number" min={0} name="deposit" id="deposit" value={form.deposit ?? ''} onChange={handleChange} /></td>
                        <th>월세</th>
                        <td><input type="number" min={0} name="monthlyRent" id="monthlyRent" value={form.monthlyRent ?? ''} onChange={handleChange} /></td>
                        <th>관리비</th>
                        <td><input type="number" min={0} name="managementFee" id="managementFee" value={form.managementFee ?? ''} onChange={handleChange} /></td>
                    </tr>
                </tbody>
            </table>

            {/* ---------- 특이사항 ---------- */}
            <p className={styles.title2}>특이사항</p>
            <textarea name="description" id="description" value={form.description ?? ''} onChange={handleChange} className={styles.textarea} />
        </>
    );
};

export default AdminRoomDetail;