import React from 'react';
import styles from './CreateChatButton.module.css';

const CreateChatButton = ({onClick}) => {
    return (
        <button
            type='button'
            className={styles['create-chat-button']}
            onClick={onClick}
            aria-label='입주민 채팅방 생성'
            title='입주민 채팅방 생성'
        >
            <img 
                src='/assets/images/icons/chat-add-group.svg'
                alt=''
            />
        </button>
    );
};

export default CreateChatButton;