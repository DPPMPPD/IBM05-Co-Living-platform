import { useState } from 'react';
import styles from './CreateChatRoom.module.css';
import axios from 'axios';

const CreateChatRoom = ({ onBack, onOpenChatRoom }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const name = title.trim();
        const content = description.trim();

        // 입력값 검증
        if (!name || !content) {
            alert('제목과 설명을 모두 입력해주세요.');
            return;
        }

        if (name.length > 20 || content.length > 100) {
            alert('제목은 30자, 설명은 100자 이내로 입력해주세요.');
            return;
        }

        if (isSubmitting) return;

        const token = sessionStorage.getItem('accessToken');

        if (!token) {
            alert('로그인이 필요합니다.');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await axios.post(
                '/api/community/chat-rooms/create/group',
                {
                    title: name,
                    description: content
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 201) {
                const chatRoomId = response.data.id;

                // 생성된 채팅방으로 바로 이동
                onOpenChatRoom?.(chatRoomId, 'GROUP', name);

                // 참여중인 채팅방 목록 갱신
                window.dispatchEvent(
                    new Event('chat-room-list-refresh')
                )
            }

        } catch (error) {
            console.error('채팅방 생성 실패:', error);

            alert(
                error.response?.data?.message ||
                '채팅방 생성에 실패했습니다.'
            );

        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <form className={styles.form} onSubmit={handleSubmit}>
                <h3 className={styles.title}>입주민 채팅방 개설</h3>

                <div className={styles.fields}>
                    <input
                        type="text"
                        placeholder={`제목(${title.length}/20)`}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={20}
                        className={styles.titleInput}
                        required
                    />

                    <textarea
                        placeholder={`설명(${description.length}/100)`}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        maxLength={100}
                        className={styles.descriptionInput}
                        required
                    />
                </div>

                <div className={styles.actions}>
                    <button 
                        type="submit" 
                        className={styles.submitButton}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? '등록 중...' : '등록'}
                    </button>

                    <button
                        type="button"
                        className={styles.cancelButton}
                        onClick={() => {onBack()}}
                    >
                        취소
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateChatRoom;