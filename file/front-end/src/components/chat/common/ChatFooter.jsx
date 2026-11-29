import React from 'react';
import styles from './ChatFooter.module.css';
import axios from 'axios';

// 관리자 채팅방 개설 및 참여 API 입력
const handleAdminInquiry = async () => {
    try{
        const token = sessionStorage.getItem('accessToken');

        if(!token) {
            throw new Error("로그인 후 이용가능합니다.");
        }

        const payload = JSON.parse(
                atob(
                    token.split('.')[1]
                        .replace(/-/g, '+')
                        .replace(/_/g, '/')
                )
            );

        const response = await axios.post(
            'api/community/chat-rooms/create/private',
            null,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const chatRoomId = response.data.id;

        if(!chatRoomId || typeof chatRoomId !== 'string') {
            throw new Error("채팅방 ID가 없습니다.");
        }

        window.dispatchEvent(
            new CustomEvent('open-chat-room', {
                detail: { 
                    chatRoomId,
                    chatRoomType: 'PRIVATE'
                }
            })
        );

        window.dispatchEvent(
            new Event('chat-room-list-refresh')
        )

    } catch(err) {
        console.error('관리자 문의 채팅방 생성 실패:', err);
    }
};

const ChatFooter = ({ isLoggedIn, onNavigate }) => {
    return (
        <footer className={styles['chat-footer']}>
            <button
                type='button'
                className={styles['chat-footer-item']}
                onClick={() => onNavigate('MAIN')}
            >
                <img src='/assets/images/icons/chat-ai-logo.svg' alt='' />
                <span>AI 서비스</span>
            </button>

            <button
                type='button'
                className={styles['chat-footer-item']}
                onClick={() => onNavigate('JOINED-CHAT')}
                disabled={!isLoggedIn}
            >
                <img src='/assets/images/icons/chat-group-list.svg' alt='' />
                <span>내 채팅방</span>
            </button>

            <button
                type='button'
                className={styles['chat-footer-item']}
                onClick={handleAdminInquiry}
                disabled={!isLoggedIn}
            >
                <img src='/assets/images/icons/chat-admin.svg' alt='' />
                <span>문의하기</span>
            </button>

        </footer>
    );
};

export default ChatFooter;