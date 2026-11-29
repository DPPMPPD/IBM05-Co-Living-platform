import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styles from './AdminBuildingDetail.module.css';
import { REGIONS } from '../../constants/region';

// 처음 빈 값
const EMPTY_FORM = { buildingName: '', region: '', buildDate: '', address: '' };

const AdminBuildingPost = () => {

    const navigate = useNavigate();
    const [form, setForm] = useState(EMPTY_FORM);       // 입력한 건물 값
    const [thumbFile, setThumbFile] = useState(null);   // 고른 썸네일 사진 (등록할 때 필수)

    // 글자 입력
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    // 사진 선택
    const handleThumbChange = (e) => {
        const file = e.target.files[0];
        if (file) setThumbFile(file);
        e.target.value = '';      // 같은 사진을 다시 골라도 선택되게
    };

    // 완료(등록): 글자 값 + 사진을 multipart로 전송
    const handleSubmit = async () => {
        // 화면에서 먼저 확인
        if (!form.buildingName.trim() || !form.region.trim() || !form.address.trim() || !form.buildDate) {
            alert('건물 이름, 지역, 준공일, 상세 주소를 모두 입력해 주세요.');
            return;
        }
        if (!REGIONS.includes(form.region.trim())) {
            alert('지역은 목록에 있는 이름으로 입력해 주세요. (예: 서울특별시, 고양시)');
            return;
        }
        if (!thumbFile) {
            alert('썸네일 사진을 선택해 주세요.');
            return;
        }

        // 이름은 백엔드 BuildingSaveReqDTO 필드, @RequestPart("thumbnail")과 같아야 함
        const formData = new FormData();
        formData.append('buildingName', form.buildingName.trim());
        formData.append('region', form.region.trim());
        formData.append('buildDate', form.buildDate);
        formData.append('address', form.address.trim());
        formData.append('thumbnail', thumbFile);

        try {
            await axios.post('/api/housing/admin/buildings', formData);
            alert('등록되었습니다.');
            navigate('/admin/housing/buildings');      // 건물 목록으로
        } catch (e) {
            alert(e.response?.data?.message ?? '등록에 실패했습니다.');
        }
    };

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
                        <td><input type="text" name="buildingName" id="buildingName" value={form.buildingName} onChange={handleChange} /></td>
                        <th>지역</th>
                        <td><input type="text" name="region" id="region" placeholder="예: 서울특별시" value={form.region} onChange={handleChange} /></td>
                        <th>준공일</th>
                        <td>
                            <input
                                type="date"
                                name="buildDate"
                                id="buildDate"
                                value={form.buildDate}
                                onChange={handleChange}
                                onClick={e => e.target.showPicker?.()}   // 칸 아무 데나 누르면 달력 열기
                            />
                        </td>
                    </tr>
                    <tr>
                        <th>상세 주소</th>
                        <td colSpan={5}><input type="text" name="address" id="address" value={form.address} onChange={handleChange} /></td>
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

                            {/* 고른 파일 이름, 없으면 안내 문구 */}
                            <span className={styles.fileName}>
                                {thumbFile ? thumbFile.name : '선택된 파일 없음'}
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </>
    );
};

export default AdminBuildingPost;