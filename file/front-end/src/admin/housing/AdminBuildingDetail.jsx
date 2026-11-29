import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import styles from './AdminBuildingDetail.module.css';
import { REGIONS } from '../../constants/region';

// 사진 주소에서 파일 이름만 꺼냄 (예: .../building/4b80a1d8-....jpg → 4b80a1d8-....jpg)
const fileNameOf = (url) => (url ? url.split('/').pop() : '');

const AdminBuildingDetail = () => {

    const { buildingId } = useParams();      // 주소의 :buildingId
    const [form, setForm] = useState(null);             // 화면에 보이고 수정할 건물 값
    const [thumbFile, setThumbFile] = useState(null);   // 새로 고른 사진 파일 (수정할 때 보낼 값)

    // 관리자 건물 상세 조회
    useEffect(() => {
        axios.get(`/api/housing/admin/buildings/${buildingId}`)
            .then(({ data }) => setForm(data))
            .catch(e => alert(e.response?.data?.message ?? '건물 정보를 불러오지 못했습니다.'));
    }, [buildingId]);

    // 글자 입력
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    // 사진 선택
    const handleThumbChange = (e) => {
        const file = e.target.files[0];
        if (file) setThumbFile(file);
    };

    // 완료(수정): 글자 값 + 새 사진(선택)을 multipart로 전송
    const handleSubmit = async () => {
    // 화면에서 먼저 확인
    if (!form.buildingName?.trim() || !form.region?.trim() || !form.address?.trim() || !form.buildDate) {
        alert('건물 이름, 지역, 준공일, 상세 주소를 모두 입력해 주세요.');
        return;
    }
    if (!REGIONS.includes(form.region.trim())) {
        alert('지역은 목록에 있는 이름으로 입력해 주세요. (예: 서울특별시, 고양시)');
        return;
    }

    // 이름은 백엔드 BuildingSaveReqDTO 필드, @RequestPart("thumbnail")과 같아야 함
    const formData = new FormData();
        formData.append('buildingName', form.buildingName.trim());
        formData.append('region', form.region.trim());
        formData.append('buildDate', form.buildDate);
        formData.append('address', form.address.trim());
        if (thumbFile) {
            formData.append('thumbnail', thumbFile);      // 새 사진을 골랐을 때만
        }

        try {
            await axios.put(`/api/housing/admin/buildings/${buildingId}`, formData);
            alert('수정되었습니다.');

            // 저장된 값으로 다시 조회 (새 사진 이름 반영)
            const { data } = await axios.get(`/api/housing/admin/buildings/${buildingId}`);
            setForm(data);
            setThumbFile(null);
        } catch (e) {
            alert(e.response?.data?.message ?? '수정에 실패했습니다.');
        }
    };

    if (!form) return <p>불러오는 중...</p>;

    return (
        <>
            <div className={styles.titlewrap}>
                <p className={styles.title}>건물 기본 정보</p>
                <button type="button" onClick={handleSubmit}>완료</button>
            </div>
            <table className={styles.b_form}>
                <tbody>
                    <tr>
                        <th>건물 이름</th>
                        <td><input type="text" name="buildingName" id="buildingName" value={form.buildingName ?? ''} onChange={handleChange} /></td>
                        <th>지역</th>
                        <td><input type="text" name="region" id="region" value={form.region ?? ''} onChange={handleChange} /></td>
                        <th>준공일</th>
                        <td>
                            <input
                                type="date"
                                name="buildDate"
                                id="buildDate"
                                value={form.buildDate ?? ''}
                                onChange={handleChange}
                                onClick={e => e.target.showPicker?.()}   // 칸 아무 데나 누르면 달력 열기
                            />
                        </td>
                    </tr>
                    <tr>
                        <th>상세 주소</th>
                        <td colSpan={5}><input type="text" name="address" id="address" value={form.address ?? ''} onChange={handleChange} /></td>
                    </tr>
                    <tr>
                        <th>썸네일</th>
                        <td colSpan={5}>
                            {/* 실제 파일 입력칸은 숨기고, label을 버튼처럼 사용 */}
                            <input
                                type="file"
                                id="thumbnail"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleThumbChange}
                                hidden
                            />
                            <label htmlFor="thumbnail" className={styles.fileBtn}>파일 찾기</label>

                            {/* 새로 고른 파일 이름, 없으면 지금 저장된 사진 이름 */}
                            <span className={styles.fileName}>
                                {thumbFile ? thumbFile.name : (fileNameOf(form.thumbUrl) || '선택된 파일 없음')}
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </>
    );
};

export default AdminBuildingDetail;