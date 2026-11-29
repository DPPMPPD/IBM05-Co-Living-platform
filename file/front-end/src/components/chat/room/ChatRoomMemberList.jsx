import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import styles from './ChatRoomMemberList.module.css';
import { addChatMemberListener } from '../websocket/chatStomp';

const ChatRoomMemberList = ({ chatRoomId, onExit, chatRoomType }) => {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [isExiting, setIsExiting] = useState(false);
    const [showOwnerSelect, setShowOwnerSelect] = useState(false);
    const [nextOwnerId, setNextOwnerId] = useState('');

    const [isExitingConfirmOpen, setIsExitingConfirmOpen] = useState(false);

    // 강제 퇴장 관련
    const [contextMenu, setContextMenu] = useState(null);
    const [banMember, setBanMember] = useState(null);
    const [isBanning, setIsBanning] = useState(false);
    const [banError, setBanError] = useState('');

    useEffect(() => {
        let cancelled = false;

        const fetchMembers = async () => {
            try {
                setLoading(true);
                setError('');

                const token = sessionStorage.getItem('accessToken');

                const response = await axios.get(
                    '/api/community/member/list',
                    {
                        params: { chatRoomId },
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!cancelled) {
                    setMembers(response.data);
                }
            } catch (err) {
                console.error('채팅방 참여자 조회 실패:', err);

                if (!cancelled) {
                    setError('참여자 목록을 불러오지 못했습니다.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        if (chatRoomId) {
            fetchMembers();
        }

        return () => {
            cancelled = true;
        };
    }, [chatRoomId]);

    // 강제 퇴장 이벤트 수신
    useEffect(() => {
        const removeListener = addChatMemberListener(
            (event, receivedRoomId) => {

                if (String(receivedRoomId) !== String(chatRoomId)) return;

                if (event.type !== 'BAN') return;

                setMembers(prev =>
                    prev.filter(member =>
                        String(member.memberId) !==
                        String(event.memberId)
                    )
                );
            }
        );

        return () => {
            removeListener();
        };
    }, [chatRoomId]);

    // 우클릭 메뉴 닫기
    useEffect(() => {
        const closeContextMenu = () => {
            setContextMenu(null);
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                closeContextMenu();
            }
        };

        window.addEventListener('click', closeContextMenu);
        window.addEventListener('resize', closeContextMenu);
        window.addEventListener('scroll', closeContextMenu, true);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('click', closeContextMenu);
            window.removeEventListener('resize', closeContextMenu);
            window.removeEventListener('scroll', closeContextMenu, true);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const handleExitChatRoom = async () => {
        if (isExiting || loading || error) return;

        const myMemberId = getMemberIdFromToken();

        // 현재 회원 정보
        const me = members.find(
            member => String(member.memberId) === String(myMemberId)
        );

        if (!me) {
            alert('현재 회원 정보를 확인할 수 없습니다.');
            return;
        }

        const otherMembers = members.filter(
            member => String(member.memberId) !== String(myMemberId)
        );

        // PUBLIC 채팅방 OWNER는 퇴장 불가
        if(chatRoomType === 'PUBLIC' && me.role === 'OWNER') {
            alert('공용 채팅방 관리자는 퇴장할 수 없습니다.')
            return;
        }

        // GROUP OWNER이고 다른 참여자가 있는 경우
        if (
            chatRoomType === 'GROUP' &&
            me.role === 'OWNER' &&
            otherMembers.length > 0) {
            setShowOwnerSelect(true);
            return;
        }

        // 일반 퇴장 확인창
        setNextOwnerId('');
        setIsExitingConfirmOpen(true)
    };

    const exitChatRoom = async (selectedOwnerId) => {

        try {
            setIsExiting(true);

            const token = sessionStorage.getItem('accessToken');

            await axios.delete('/api/community/chat/exit', {
                params: { chatRoomId },
                headers: {
                    Authorization: `Bearer ${token}`
                },
                ...(selectedOwnerId != null && {
                    data: {
                        nextOwnerId: Number(selectedOwnerId)
                    }
                })
            });

            window.dispatchEvent(
                new Event('chat-room-list-refresh')
            );

            onExit?.();

        } catch (err) {
            console.error('채팅방 나가기 실패:', err.response?.data);
            alert('채팅방 나가기에 실패했습니다.');
        } finally {
            setIsExiting(false);
        }
    };

    // 특정 참여자 강제 퇴장
    const handleBanMember = async () => {
        if (!banMember || isBanning) return;

        try {
            setIsBanning(true);
            setBanError('');

            const token = sessionStorage.getItem('accessToken');

            if(!token) throw new Error("로그인이 필요한 서비스입니다.");

            await axios.delete('/api/community/member/banning', {
                params: {
                    chatRoomId
                },
                headers: {
                    Authorization: `Bearer ${token}`
                },
                data: {
                    memberId: Number(banMember.memberId)
                }
            });

            // 강제 퇴장된 회원을 참여자 목록에서 제거
            setMembers(prev =>
                prev.filter(member =>
                    String(member.memberId) !==
                    String(banMember.memberId)
                )
            );

            // 채팅방 목록 갱신
            window.dispatchEvent(
                new Event('chat-room-list-refresh')
            );

            // 모달 닫기
            setBanMember(null);

        } catch (err) {
            console.error('강제 퇴장 실패:', err);

            setBanError(
                err.response?.data?.message ||
                '강제 퇴장 처리에 실패했습니다.'
            );

        } finally {
            setIsBanning(false);
        }
    };

    // 헤더 토큰으로부터 memberId 추출
    const getMemberIdFromToken = () => {
        try {
            const token = sessionStorage.getItem('accessToken');
            if (!token) return;

            const payload = token.split('.')[1];

            const base64 = payload
                .replace(/-/g, '+')
                .replace(/_/g, '/');

            const decoded = JSON.parse(
                atob(base64)
            );

            return decoded.sub ?? null;

        } catch (error) {
            console.error('JWT 디코딩 실패:', error);
            return null;
        }
    };

    // 참여자 우클릭
    const handleMemberContextMenu = (e, member) => {
        e.preventDefault();
        e.stopPropagation();

        const rect = e.currentTarget.getBoundingClientRect();
        setContextMenu(null);

        const myMemberId = getMemberIdFromToken();

        const me = members.find(
            item => String(item.memberId) === String(myMemberId)
        );

        // 방장만 강제 퇴장 가능
        if (me?.role !== 'OWNER') return;

        // 본인 강제 퇴장 방지
        if (String(member.memberId) === String(myMemberId)) return;

        // 다른 OWNER 강제 퇴장 방지
        if (member.role === 'OWNER') return;

        // 1:1 문의 채팅방 제외
        if (chatRoomType === 'PRIVATE') return;

        setContextMenu({
            member,
            x: Math.max(0, rect.right - 140),
            y: Math.min(rect.top + 30, window.innerHeight - 60)
        });
    };

    return (
        <div className={styles.container}>

            {showOwnerSelect ? (

                /* OWNER 권한 위임 화면 */
                <div className={styles.ownerSelect}>

                    <h4 className={styles.ownerSelectTitle}>
                        방장 권한 위임
                    </h4>

                    <p className={styles.ownerSelectMessage}>
                        채팅방을 나가기 전에
                        <br />
                        다음 방장을 선택해주세요.
                    </p>

                    <select
                        className={styles.ownerDropdown}
                        value={nextOwnerId}
                        onChange={(e) => setNextOwnerId(e.target.value)}
                        disabled={isExiting}
                    >
                        <option value="">참여자 선택</option>

                        {members
                            .filter(member => member.role !== 'OWNER')
                            .map(member => (
                                <option
                                    key={member.memberId}
                                    value={member.memberId}
                                >
                                    {member.memberName}
                                </option>
                            ))}
                    </select>

                    <div className={styles.ownerSelectActions}>

                        <button
                            type="button"
                            className={styles.dialogConfirmBtn}
                            disabled={!nextOwnerId || isExiting}
                            onClick={() => setIsExitingConfirmOpen(true)}
                        >
                            권한 위임 후 나가기
                        </button>

                        <button
                            type="button"
                            className={styles.dialogCancelBtn}
                            disabled={isExiting}
                            onClick={() => {
                                setShowOwnerSelect(false);
                                setNextOwnerId('');
                            }}
                        >
                            취소
                        </button>

                    </div>
                </div>

            ) : (

                /* 기존 참여자 목록 화면 */
                <>
                    <div className={styles.memberList}>
                        {loading ? (
                            <p>불러오는 중...</p>
                        ) : error ? (
                            <p>{error}</p>
                        ) : members.length === 0 ? (
                            <p>참여자가 없습니다.</p>
                        ) : (
                            members.map((member) => (
                                <div
                                    key={member.memberId}
                                    className={styles.memberItem}
                                    onContextMenu={(e) =>
                                        handleMemberContextMenu(e, member)
                                    }
                                >
                                    <span>{member.memberName}</span>

                                    {member.role === 'OWNER' && (
                                        <img
                                            src="/assets/images/icons/chat-owner.svg"
                                            alt=""
                                        />
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    <button
                        type="button"
                        className={styles.exitButton}
                        onClick={handleExitChatRoom}
                        disabled={isExiting || loading || !!error}
                    >
                        {isExiting ? '처리 중...' : '채팅방 나가기'}

                        <img
                            src="/assets/images/icons/chat-room-leave.svg"
                            alt=""
                        />
                    </button>
                </>
            )}

            {/* 공통 퇴장 확인창 */}
            {isExitingConfirmOpen && (
                <div className={styles.dialogBackdrop}>
                    <div className={styles.dialog}>

                        <h4 className={styles.dialogTitle}>
                            채팅방 나가기
                        </h4>

                        <p className={styles.dialogMessage}>
                            {showOwnerSelect
                                ? '방장 권한을 위임하고\n나가시겠습니까?'
                                : '정말 나가시겠습니까?'}
                        </p>

                        <div className={styles.dialogActions}>

                            <button
                                type="button"
                                className={styles.dialogCancelBtn}
                                onClick={() => setIsExitingConfirmOpen(false)}
                                disabled={isExiting}
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                className={styles.dialogConfirmBtn}
                                onClick={() => exitChatRoom(
                                    showOwnerSelect ? nextOwnerId : null
                                )}
                                disabled={isExiting}
                            >
                                {isExiting ? '퇴장 중...' : '나가기'}
                            </button>

                        </div>
                    </div>
                </div>
            )}

            {/* 강제 퇴장 확인 모달 */}
            {banMember && (
                <div className={styles.dialogBackdrop}>
                    <div className={styles.dialog}>

                        <h4 className={styles.dialogTitle}>
                            강제 퇴장
                        </h4>

                        <p className={styles.dialogMessage}>
                            {banMember.memberName}님을
                            강제 퇴장시키겠습니까?
                        </p>

                        <p className={styles.banWarning}>
                            강제 퇴장된 회원은 해당 채팅방에
                            다시 참여할 수 없습니다.
                        </p>

                        {banError && (
                            <p className={styles.banError}>
                                {banError}
                            </p>
                        )}

                        <div className={styles.dialogActions}>
                            <button
                                type="button"
                                className={styles.dialogCancelBtn}
                                onClick={() => {
                                    setBanMember(null);
                                    setBanError('');
                                }}
                                disabled={isBanning}
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                className={`${styles.dialogConfirmBtn} ${styles.banConfirmBtn}`}
                                onClick={handleBanMember}
                                disabled={isBanning}
                            >
                                {isBanning ? '처리 중...' : '강제 퇴장'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 참여자 우클릭 메뉴 */}
            {contextMenu && createPortal(
                <div
                    className={styles.contextMenu}
                    style={{
                        left: contextMenu.x,
                        top: contextMenu.y
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        className={styles.contextMenuItem}
                        onClick={() => {
                            setBanMember(contextMenu.member);
                            setBanError('');
                            setContextMenu(null);
                        }}
                    >
                        강제 퇴장
                    </button>
                </div>,
                document.body
            )}
        </div>
    );
};

export default ChatRoomMemberList;