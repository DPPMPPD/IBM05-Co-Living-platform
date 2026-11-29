import React, { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './AdminMemberList.module.css';
import housing from '../housing/AdminHousing.module.css';
import layout from '../AdminLayout.module.css';

const PAGE_SIZE = 13;

// 가입일 (UTC → 한국 시간 "2026-11-12 15:30:00")
const toDateTime = (instant) =>
    instant ? new Date(instant).toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }) : '-';

// 전화번호 01012345678 → 010-1234-5678
const toPhone = (p) => (p ? p.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3') : '-');

const AdminMemberList = () => {

    const [members, setMembers] = useState([]);     // 전체 회원 (한 번에 받음)
    const [page, setPage] = useState(1);

    // 회원 목록 조회
    useEffect(() => {
        axios.get('/api/members/all/list')
            .then(({ data }) => setMembers(data))
            .catch(e => alert(e.response?.data?.message ?? '회원 목록을 불러오지 못했습니다.'));
    }, []);

    // 페이지 나누기 (13명씩)
    const totalPages = Math.max(Math.ceil(members.length / PAGE_SIZE), 1);
    const pageMembers = members.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
        <>
            <div className={housing.titlewrap}>
                <div>
                    <h2 className={layout.pageTitle}>회원 관리</h2>
                    <p className={layout.titleDes}>회원 목록을 확인합니다.</p>
                </div>
            </div>

            <div className={styles.listwrap}>
                <table className={styles.b_table}>
                    <thead>
                        <tr>
                            <th>번호</th>
                            <th>가입 날짜 시간</th>
                            <th>이름</th>
                            <th>이메일</th>
                            <th>전화번호</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pageMembers.length === 0 ? (
                            <tr>
                                <td colSpan={6}>가입한 회원이 없습니다.</td>
                            </tr>
                        ) : (
                            pageMembers.map(member => (
                                <tr key={member.memberId}>
                                    <td>{member.memberId}</td>
                                    <td>{toDateTime(member.createdAt)}</td>
                                    <td>{member.name}</td>
                                    <td>{member.email}</td>
                                    <td>{toPhone(member.phone)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* 페이지네이션: 항상 표시, 번호만 */}
                <div className={housing.pagination}>
                    {pageNumbers.map(number => (
                        <button
                            type="button"
                            key={number}
                            className={number === page ? housing.active : ''}
                            onClick={() => setPage(number)}
                        >
                            {number}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
};

export default AdminMemberList;