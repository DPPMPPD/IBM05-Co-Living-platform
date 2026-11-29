
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill';
import axios from 'axios';
import 'react-quill/dist/quill.snow.css';
import noticeApi from '../../pages/notice/NoticeApi';
import styles from '../AdminLayout.module.css';
import Styles from './AdminNoticeWrite.module.css';

const AdminNoticeWrite = () => {

    const navigate = useNavigate();
    const { id } = useParams();

    // 등록 / 수정 구분
    const isEdit = Boolean(id);

    // 로그인 정보
    const role = sessionStorage.getItem('role');

    // 관리자 권한 확인
    const isAdmin = role === 'ADMIN';

    // 입력 데이터
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    // 공지사항 DTO 데이터
    const [type, setType] = useState('ALL');
    const [targetBuildingId, setTargetBuildingId] = useState(0);

    const [loading, setLoading] = useState(false);

    // 에디터 툴바 설정
    const modules = {
        toolbar: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ color: [] }, { background: [] }],
            [{ list: 'ordered' }, { list: 'bullet' }],
            [{ align: [] }],
            ['link'],
            ['clean']
        ]
    };

    // 수정 모드일 경우 기존 데이터 조회
    useEffect(() => {

        if (isAdmin && isEdit) {
            fetchNotice();
        }

    }, [id, isAdmin]);

    const [buildings, setBuildings] = useState([]);

    // 
    useEffect(() => {
        const fetchBuildings = async () => {
            try {
                const response = await axios.get("/api/housing/admin/buildings/names");
                console.log("건물 목록 응답:", response.data);
                setBuildings([
                    { buildingId: 0, buildingName: "전체 공지" },
                    ...response.data
                ]);
            } catch (error) {
                console.error("건물 목록 조회 실패:", error);
            }
        };

        fetchBuildings();
    }, []);

    // 기존 공지사항 조회
    const fetchNotice = async () => {

        try {

            setLoading(true);

            const response =
                await noticeApi.findByIdForAdmin(id,role);

            const data = response.data;

            setTitle(data.title ?? '');
            setContent(data.content ?? '');
            setType(data.type ?? 'ALL');

            setTargetBuildingId(
                data.targetBuildingId ?? 0
            );

        } catch (error) {

            console.error('공지사항 조회 오류:', error);
            console.error('서버 응답:', error.response?.data);

            alert('공지사항 정보를 불러오지 못했습니다.');

        } finally {

            setLoading(false);

        }

    };

    // 등록 및 수정
    const handleSubmit = async () => {

        // 관리자 권한 확인
        if (!isAdmin) {

            alert('관리자만 이용할 수 있습니다.');
            navigate('/admin/notice');
            return;

        }

        // 제목 검사
        if (!title.trim()) {

            alert('제목을 입력해주세요.');
            return;

        }

        // 내용 검사
        const plainContent = content
            .replace(/<[^>]*>/g, '')
            .replace(/&nbsp;/g, ' ')
            .trim();

        if (!plainContent) {

            alert('내용을 입력해주세요.');
            return;

        }

        try {

            setLoading(true);

            // 백엔드 CreateNoticesRequest DTO에 맞춘 데이터
            const data = {

                title: title.trim(),

                content: content,

                type: type,

                targetBuildingId: Number(targetBuildingId)

            };

            console.log('공지사항 전송 데이터:', data);
            console.log('관리자 ROLE:', role);

            if (isEdit) {

                // 공지사항 수정
                const response = await noticeApi.update(
                    id,
                    data,
                    role,
                );

                console.log('수정 결과:', response.data);

                alert('공지사항이 수정되었습니다.');

            } else {

                // 공지사항 등록
                const response = await noticeApi.create(
                    data,
                    role,
                );

                console.log('등록 결과:', response.data);

                alert('공지사항이 등록되었습니다.');

            }

            navigate('/admin/notice');

        } catch (error) {

            console.error('공지사항 저장 오류:', error);

            console.error(
                '서버 응답:',
                error.response?.data
            );

            console.error(
                'HTTP 상태:',
                error.response?.status
            );

            alert(
                error.response?.data?.message ||
                '공지사항 저장에 실패했습니다.'
            );

        } finally {

            setLoading(false);

        }

    };

    // 관리자 접근 제한
    if (!isAdmin) {

        return (

            <div className={Styles.noticeWriteWrap}>

                <h2 className={styles.pageTitle}>
                    접근 권한이 없습니다.
                </h2>

                <button
                    type="button"
                    onClick={() => navigate('/admin/notice')}
                >
                    목록으로 돌아가기
                </button>

            </div>

        );

    }

    // 수정 데이터 로딩
    if (loading && isEdit && !title && !content) {

        return (

            <div className={Styles.noticeWriteWrap}>
                공지사항 정보를 불러오는 중입니다.
            </div>

        );

    }

    return (

        <div className={Styles.noticeWriteWrap}>

            {/* 페이지 제목 */}
            <h2 className={styles.pageTitle}>
                공지사항
            </h2>

            <p className={styles.titleDes}>
                {isEdit
                    ? '공지사항을 수정할 수 있습니다.'
                    : '새로운 공지사항을 등록할 수 있습니다.'}
            </p>

            <div className={Styles.writeForm}>

                {/* 제목 */}
                <div className={Styles.formRow}>

                    <label>제목</label>

                    <input
                        type="text"
                        value={title}
                        onChange={(e) =>
                            setTitle(e.target.value)
                        }
                        placeholder="제목을 입력하세요."
                    />

                </div>

                {/* 공지사항 유형 */}
                <div className={Styles.formRow}>

                    <label>공지 유형</label>

                    <select
                        value={targetBuildingId}
                        onChange={(e) => {
                            console.log("선택한 원본 값:", e.target.value);

                            const buildingId = Number(e.target.value);

                            console.log("변환한 건물 ID:", buildingId);

                            setTargetBuildingId(buildingId);
                            setType(buildingId === 0 ? 'ALL' : 'BUILDING');
                        }}
                    >
                        {buildings.map((building) => (
                            <option
                                key={building.buildingId}
                                value={building.buildingId}
                            >
                                {building.buildingName}
                            </option>
                        ))}
                    </select>

                </div>

                {/* 본문 에디터 */}
                <div className={Styles.formRow}>

                    <label>내용</label>

                    <div className={Styles.editorArea}>

                        <ReactQuill
                            theme="snow"
                            value={content}
                            onChange={setContent}
                            modules={modules}
                            placeholder="공지사항 내용을 입력하세요."
                        />

                    </div>

                </div>

            </div>

            {/* 하단 버튼 */}
            <div className={Styles.bottomArea}>

                <button
                    type="button"
                    className={Styles.cancelBtn}
                    onClick={() =>
                        navigate('/admin/notice')
                    }
                    disabled={loading}
                >
                    취소
                </button>

                <button
                    type="button"
                    className={Styles.submitBtn}
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading
                        ? '처리 중...'
                        : isEdit
                            ? '수정'
                            : '등록'}
                </button>

            </div>

        </div>

    );

};

export default AdminNoticeWrite;
