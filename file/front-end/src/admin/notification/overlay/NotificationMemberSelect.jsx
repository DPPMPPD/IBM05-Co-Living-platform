import React, { useEffect, useState } from 'react';
import axios from 'axios';

import styles from './NotificationMemberSelect.module.css';

const NotificationMemberSelect = ({
    selectedBuilding,
    buildings,
    selectedMembers,
    setSelectedMembers,
    onBack,
    onNext
}) => {

    const [members, setMembers] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    // 선택한 지점의 회원 조회
    useEffect(() => {

        const controller = new AbortController();

        const url = selectedBuilding.buildingId === null
            ? '/api/members/all/list'
            : `/api/members/building/${selectedBuilding.buildingId}`;

        setIsLoading(true);
        setError('');

        axios.get(url, {
            signal: controller.signal
        })
            .then(({ data }) => {
                
                setMembers(data);
            })
            .catch(e => {
                if (axios.isCancel(e)) return;

                setError(
                    e.response?.data?.message
                    ?? '회원 목록을 불러오지 못했습니다.'
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            });

        return () => controller.abort();

    }, [selectedBuilding.buildingId]);

    // 건물 ID를 건물 이름으로 변환
    const getBuildingName = buildingId => {

        return buildings.find(
            building => building.buildingId === buildingId
        )?.buildingName ?? '미지정';
    };

    // 회원 표시 이름
    const getMemberLabel = member => {

        return `${member.name}`;
    };

    // 검색 필터링
    const filteredMembers = members.filter(member =>
        getMemberLabel(member)
            .toLowerCase()
            .includes(keyword.trim().toLowerCase())
    );

    // 회원 선택 여부
    const isSelected = memberId =>
        selectedMembers.some(
            member => member.memberId === memberId
        );

    // 개별 회원 선택 및 해제
    const handleToggleMember = member => {

        setSelectedMembers(prev => {

            const exists = prev.some(
                item => item.memberId === member.memberId
            );

            if (exists) {
                return prev.filter(
                    item => item.memberId !== member.memberId
                );
            }

            return [...prev, member];
        });
    };

    // 현재 검색 결과 전체 선택 여부
    const isAllSelected =
        filteredMembers.length > 0 &&
        filteredMembers.every(member =>
            isSelected(member.memberId)
        );

    // 전체 선택 및 해제
    const handleToggleAll = () => {

        setSelectedMembers(prev => {

            const filteredIds = new Set(
                filteredMembers.map(member => member.memberId)
            );

            if (isAllSelected) {
                return prev.filter(
                    member => !filteredIds.has(member.memberId)
                );
            }

            const selectedIds = new Set(
                prev.map(member => member.memberId)
            );

            return [
                ...prev,
                ...filteredMembers.filter(
                    member => !selectedIds.has(member.memberId)
                )
            ];
        });
    };

    return (
        <div className={styles.container}>

            {/* 상단 헤더 */}
            <div className={styles.header}>

                <button
                    type="button"
                    className={styles.backButton}
                    onClick={onBack}
                    aria-label="뒤로가기"
                >
                    ‹
                </button>

                <h3>멤버 선택</h3>

            </div>

            {/* 회원 검색 */}
            <div className={styles.searchArea}>

                <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="멤버 검색"
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                />

            </div>

            {/* 전체 선택 */}
            <label className={styles.selectAll}>

                <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleToggleAll}
                    disabled={
                        isLoading ||
                        filteredMembers.length === 0
                    }
                />

                <span>전체 선택</span>

            </label>

            {/* 회원 목록 */}
            <div className={styles.memberList}>

                {isLoading ? (

                    <p className={styles.empty}>
                        회원 목록을 불러오는 중입니다.
                    </p>

                ) : error ? (

                    <p className={styles.empty}>{error}</p>

                ) : filteredMembers.length === 0 ? (

                    <p className={styles.empty}>
                        조회된 회원이 없습니다.
                    </p>

                ) : (

                    filteredMembers.map(member => (

                        <label
                            key={member.memberId}
                            className={styles.memberItem}
                        >

                            <img
                                src="/assets/images/icons/chat_account_circle.svg"
                                alt=""
                                className={styles.memberIcon}
                            />

                            <span className={styles.memberName}>
                                {getMemberLabel(member)}
                            </span>

                            <input
                                type="checkbox"
                                checked={isSelected(member.memberId)}
                                onChange={() =>
                                    handleToggleMember(member)
                                }
                            />

                        </label>
                    ))
                )}

            </div>

            {/* 하단 선택 버튼 */}
            <div className={styles.footer}>

                <span className={styles.selectedCount}>
                    {selectedMembers.length}명 선택됨
                </span>

                <button
                    type="button"
                    className={styles.selectButton}
                    disabled={
                        isLoading ||
                        !!error ||
                        selectedMembers.length === 0
                    }
                    onClick={onNext}
                >
                    선택하기
                </button>

            </div>

        </div>
    );
};

export default NotificationMemberSelect;