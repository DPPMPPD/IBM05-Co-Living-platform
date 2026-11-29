import React, { useContext, useEffect, useState, useRef } from 'react';
import NavMenu from './NavMenu';
import Logo from './Logo';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
// 알림 실시간 수신을 위한 STOMP 설정
import { addNotificationListener } from '../components/chat/websocket/chatStomp';
import NotificationOverlay from '../components/notification/NotificationOverlay';
import notificationStyles from '../components/notification/NotificationOverlay.module.css';

const readAuth = () => ({
    token: sessionStorage.getItem('accessToken'),
    name: sessionStorage.getItem('name'),
    email: sessionStorage.getItem('email'),
    role: sessionStorage.getItem('role'),
});

const displayName = ({ name, email }) => name || (email ? email.split('@')[0] : '')


const Header = (props) => {

    const navigate = useNavigate();
    const [auth, setAuth] = useState(readAuth);

    const [alarms, setAlarms] = useState([]); 
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const notificationRef = useRef(null);

    // 알림음 객체
    const notificationAudioRef = useRef(null);

    // 중복 알림음 방지
    const receivedNotificationIds = useRef(new Set());

    // 알림음 ON/OFF 상태
    const[isSoundEnabled, setIsSoundEnabled] = useState(() => {
        return localStorage.getItem('notificationSoundEnabled') !== 'false';
    })

    // STOMP에서 최신 알림음 설정 참조
    const isSoundEnabledRef = useRef(isSoundEnabled);

    // 신규 알림 확인 변수
    const hasAlarm = alarms.some(alarm => alarm.status === 'UNREAD');
    

    // 로그인·로그아웃이 일어나면 메뉴 다시 그리기
    useEffect(() => {
        const refresh = () => setAuth(readAuth());
        window.addEventListener('auth-change', refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener('auth-change', refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    // 기존 알림 목록 조회 - 알림에 읽지 않은 알림 조회시 미확인 붉은점 계속표기
    useEffect(() => {
        if (!auth.token || auth.role === 'ADMIN') {
            setAlarms([]);
            return;
        }

        let cancelled = false;

        const fetchNotifications = async () => {
            try {
                const { data } = await axios.get(
                    '/api/community/notification/list'
                );

                if (!cancelled) {
                    setAlarms(prev => {
                        const notificationMap = new Map();

                        data.forEach(alarm => {
                            notificationMap.set(alarm.id, alarm);
                        });

                        // 조회 중 수신한 실시간 알림 유지
                        prev.forEach(alarm => {
                            if (!notificationMap.has(alarm.id)) {
                                notificationMap.set(alarm.id, alarm);
                            }
                        });

                        return Array.from(notificationMap.values());
                    });
                }

            } catch (err) {
                console.error('Header 알림 목록 조회 실패:', err);
            }
        };

        fetchNotifications();

        return () => {
            cancelled = true;
        };

    }, [auth.token, auth.role]);

    // 알림음 초기화
    useEffect(() => {
        const audio = new Audio('/assets/sounds/new-notification-pixabay.mp3');

        audio.volume = 1;
        audio.preload = 'auto';

        notificationAudioRef.current = audio;

        return () => {
            audio.pause();
            notificationAudioRef.current = null;
        };
    }, []);

    // STOMP 실시간 알림 수신
    useEffect(() => {
        
        // 관리자는 알림 수신 X
        if (!auth.token || auth.role === 'ADMIN') {
            setAlarms([]);
            return;
        }

        const removeListener = addNotificationListener((notification) => {

            // 중복 알림음 방지
            if(!receivedNotificationIds.current.has(notification.id)) {
                receivedNotificationIds.current.add(notification.id);

                // 신규 알림음 재생
                playNotificationSound();
            }

            setAlarms(prev => {
                // 중복 알림 방지
                if (prev.some(alarm => alarm.id === notification.id)) {
                    return prev;
                }

                return [notification, ...prev];
            });
        });

        return () => {
            removeListener();
        };
    }, [auth.token, auth.role]);

    // 알림 오버레이 외부 클릭 시 닫기
    useEffect(() => {
        if (!isNotificationOpen) return;

        const handleOutsideClick = (event) => {
            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setIsNotificationOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsNotificationOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isNotificationOpen]);

    const logout = async () => {
        try {
            await axios.post('/api/auth/logout', null, { withCredentials: true });   // 토큰은 interceptor가 붙임
        } catch (e) {
            // 토큰이 이미 만료됐어도 화면에서는 로그아웃 처리
        } finally {
            ['accessToken', 'email', 'name', 'role'].forEach(key => sessionStorage.removeItem(key));

            // 채팅 오버레이 상태 초기화
            sessionStorage.removeItem('chatCurrentPage');
            sessionStorage.removeItem('activeChatRoomId');

            window.dispatchEvent(new Event('auth-change'));
            // 새로고침
            window.location.replace('/');
            //navigate('/');
        }
    };

    // 알림음 ON/OFF 변경 - STOMP 리스너 등록 이후 최신 ON/OFF 설정 참고
    const handleToggleNotificationSound = () => {
        const nextValue = !isSoundEnabledRef.current;

        isSoundEnabledRef.current = nextValue;
        setIsSoundEnabled(nextValue);

        localStorage.setItem(
            'notificationSoundEnabled',
            String(nextValue)
        );

        // OFF 전환 시 재생 중인 알림음 중단
        if (!nextValue && notificationAudioRef.current) {
            notificationAudioRef.current.pause();
            notificationAudioRef.current.currentTime = 0;
        }
    };

    // 알림음 재생
    const playNotificationSound = () => {
        
        // 알림음 OFF 상태일시 재생X
        if(!isSoundEnabledRef.current) return;

        const audio = notificationAudioRef.current;

        if(!audio) return;

        audio.currentTime = 0;

        audio.play().catch(err => {
            console.warn('알림음 재생 실패', err);
        });
    };

    // 알림 읽음 상태 갱신
    const handleNotificationRead = (notificationId) => {
        setAlarms(prev =>
            prev.map(alarm =>
                alarm.id === notificationId
                    ? { ...alarm, status: 'READ' }
                    : alarm
            )
        );
    };

    // 알림 삭제 상태 갱신
    const handleNotificationDelete = (notificationId) => {
        setAlarms(prev =>
            prev.filter(alarm => alarm.id !== notificationId)
        )
    }

    // 전체 알림 읽음 상태 갱신
    const handleAllNotificationRead = () => {
        setAlarms(prev => 
            prev.map(alarm => ({
                ...alarm,
                status: 'READ'
            }))
        );
    };

    const handleAllNotificationDelete = () => {
        setAlarms([]);
    }

    return (
        <>
            {/* ==================== Header Start Here ==================== */}
            <header className="header">
                <nav className="header-inner">

                        <div className="logo">
                            <Logo/>
                        </div>

                        <div className="header-menu">
                            <NavMenu navMenusClass="" />
                        </div>

                        <div className="header-right-menu">
                            {auth.token ? (
                                <>
                                    {auth.role !== 'ADMIN' && (
                                        <div 
                                            className={notificationStyles.wrapper}
                                            ref={notificationRef}
                                        >
                                            <button 
                                                type="button" 
                                                className={`${notificationStyles['alarm-btn']} ${
                                                    isNotificationOpen ? notificationStyles['alarm-btn-active'] : ''
                                                }`}
                                                onClick={() => setIsNotificationOpen(prev => !prev)}
                                                aria-expanded={isNotificationOpen}
                                            >
                                                <img src="/assets/images/icons/alarm.svg" alt="알림" />
                                                {hasAlarm && <span className="alarm-dot"></span>}
                                            </button>

                                            {/* 알림버튼 클릭시 오픈되는 오버레이창 */}
                                            {isNotificationOpen && (
                                                <NotificationOverlay
                                                    alarms={alarms}
                                                    onClose={() => setIsNotificationOpen(false)}
                                                    onNotificationRead={handleNotificationRead}
                                                    onNotificationDelete={handleNotificationDelete}
                                                    onAllNotificationRead={handleAllNotificationRead}
                                                    onAllNotificationDelete={handleAllNotificationDelete}
                                                    isSoundEnabled={isSoundEnabled}
                                                    onToggleNotificationSound={handleToggleNotificationSound}
                                                />
                                            )}
                                        </div>
                                    )}
                                    <span className="user-name">
                                        {displayName(auth)} 님
                                    </span>
                                    {auth.role === 'ADMIN'
                                        ? <Link to="/admin" className='adminpage'>관리자</Link>
                                        : <Link to="/mypage">내 정보</Link>}
                                    <button type="button" onClick={logout}>로그아웃</button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login">로그인</Link>
                                    <Link to="/signup">회원가입</Link>
                                </>
                            )}
                        </div>
                    </nav>
            </header>
            {/* ==================== Header End Here ==================== */}   
        </>
    );
};

export default Header;  