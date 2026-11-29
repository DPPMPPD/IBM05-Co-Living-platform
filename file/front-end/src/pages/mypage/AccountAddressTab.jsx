import React from 'react';
import { useLocation } from 'react-router-dom';
import styles from './Mypage.module.css';

const AccountAddressTab = () => {

    const location = useLocation();
    
    return (
        <>
            <div className={styles.pagecon}></div>
        </>
    );
};

export default AccountAddressTab;