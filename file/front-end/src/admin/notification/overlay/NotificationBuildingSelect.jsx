import React from 'react';

import styles from './NotificationBuildingSelect.module.css';

const NotificationBuildingSelect = ({
    buildings,
    isLoading,
    error,
    onSelect,
    onClose
}) => {

    // 전체 회원 선택용 가상 지점
    const allBuilding = {
        buildingId: null,
        buildingName: '전체'
    };

    return (
        <div className={styles.container}>

            {/* 상단 헤더 */}
            <div className={styles.header}>

                <button
                    type="button"
                    className={styles.closeButton}
                    onClick={onClose}
                    aria-label="닫기"
                >
                    ×
                </button>

                <h3>지점 선택</h3>

            </div>

            {/* 지점 목록 */}
            <div className={styles.buildingList}>

                {isLoading ? (
                    <div className={styles.empty}>
                        건물 목록을 불러오는 중입니다.
                    </div>
                ) : error ? (
                    <div className={styles.empty}>
                        {error}
                    </div>
                ) : (
                    <>
                        {/* 전체 지점 */}
                        <button
                            type="button"
                            className={styles.buildingItem}
                            onClick={() => onSelect(allBuilding)}
                        >
                            <span>전체</span>

                            <span className={styles.arrow}>
                                ›
                            </span>
                        </button>

                        {/* 실제 건물 목록 */}
                        {buildings.map(building => (
                            <button
                                type="button"
                                key={building.buildingId}
                                className={styles.buildingItem}
                                onClick={() => onSelect(building)}
                            >
                                <span>
                                    {building.buildingName}
                                </span>

                                <span className={styles.arrow}>
                                    ›
                                </span>
                            </button>
                        ))}
                    </>
                )}

            </div>

        </div>
    );
};

export default NotificationBuildingSelect;