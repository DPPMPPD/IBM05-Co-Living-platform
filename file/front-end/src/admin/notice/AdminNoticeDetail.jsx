
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import noticeApi from "../../pages/notice/NoticeApi";
import styles from '../AdminLayout.module.css';
import Styles from './AdminNoticeDetail.module.css';
import axios from 'axios';

const AdminNoticeDetail = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [notice, setNotice] = useState(null);
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(true);

    const role = sessionStorage.getItem('role');

    // 공지사항 상세 조회
    useEffect(() => {

        const fetchDetail = async () => {

            try {

                const response =
                    await noticeApi.findByIdForAdmin(id, role);

                setNotice(response.data);

            } catch (error) {

                console.error('공지사항 조회 오류:', error);

                alert('공지사항 조회에 실패했습니다.');

            } finally {

                setLoading(false);

            }

        };

        fetchDetail();

    }, [id, role]);

    useEffect(() => {
        axios.get('/api/housing/admin/buildings/names')
            .then(({ data }) => setBuildings(data))
            .catch(error => console.error('건물 목록 조회 오류:', error));
    }, []);                                                   // ① [] 추가

    const targetName = (buildingId) => {
        if (!buildingId) return '전체';
        const building = buildings.find(b => b.buildingId === Number(buildingId));   // ② b.buildingId
        return building ? building.buildingName : `건물 #${buildingId}`;
    };

    // 공지사항 삭제
    const handleDelete = async () => {

        if (!window.confirm('정말 삭제하시겠습니까?')) {
            return;
        }

        try {

            await noticeApi.delete(id, role);

            alert('공지사항이 삭제되었습니다.');

            navigate('/admin/notice');

        } catch (error) {

            console.error('공지사항 삭제 오류:', error);

            alert('공지사항 삭제에 실패했습니다.');

        }

    };

    if (loading) {
        return <p>불러오는 중입니다.</p>;
    }

    if (!notice) {
        return <p>공지사항이 없습니다.</p>;
    }

    return (
        <>
            <h2 className={styles.pageTitle}>
                공지사항 상세
            </h2>

            {/* 공지사항 제목 */}
                <div className={Styles.detailTitle}>
                    {notice.title}
                </div>

                {/* 공지사항 정보 */}
                <div className={Styles.detailInfo}>
                    <span>공지사항</span>
                    <span>유형 : {targetName(notice.targetBuildingId)}</span>
                </div>

                {/* 공지사항 내용 */}
                <div
                    className={Styles.detailContent}
                    dangerouslySetInnerHTML={{
                        __html: notice.content ?? ''
                    }}
                />

            {/* 하단 버튼 */}
            <div className={Styles.bottomArea}>

                <button
                    className={Styles.listBtn}
                    onClick={() => navigate('/admin/notice')}
                >
                    목록
                </button>

                <div className={Styles.rightButtons}>

                    {/* 수정 */}
                    <button
                        className={Styles.editBtn}
                        onClick={() =>
                            navigate(`/admin/notice/${id}/edit`)
                        }
                    >
                        수정
                    </button>

                    {/* 삭제 */}
                    <button
                        className={Styles.deleteBtn}
                        onClick={handleDelete}
                    >
                        삭제
                    </button>

                </div>

            </div>
        </>

    );

};

export default AdminNoticeDetail;