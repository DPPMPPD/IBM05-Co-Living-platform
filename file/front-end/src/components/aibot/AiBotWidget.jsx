import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import client, { clearAuth, getToken } from '../../api/client';
import ResidentChatRoom from './ResidentChatRoom';
import AiServiceIcon from './AiServiceIcon';
import styles from './AiBotWidget.module.css';

// TRUSTY BOT 팝업 위젯
// 하단 탭: AI 서비스 / 입주민 채팅방(팀원 구현 예정) / 문의하기
// AI 서비스 탭 안에서 모드 선택
//  - visitor : 예비 입주민 도우미 AI 헬퍼 (공개 채팅, 토큰 없이 호출)
//  - member  : 입주민 도우미 AI 헬퍼 (로그인 필요, 예약/취소는 확인 버튼을 눌러야 실행됨)

const MODES = {
    visitor: {
        label: '예비 입주민 도우미 AI 헬퍼',
        greeting: '안녕하세요! 입주 도우미 Trusty입니다.\n입주 조건이나 절차를 편하게 물어보세요.',
        placeholder: '입주 조건이나 절차를 물어보세요',
        chips: ['입주 절차가 궁금해요', '입주 조건을 정리해 주세요'],
    },
    member: {
        label: '입주민 도우미 AI 헬퍼',
        greeting: '안녕하세요, 입주민 도우미 Trusty입니다.\n공용시설 예약과 취소를 도와드릴게요.',
        placeholder: '무엇이든 물어보세요',
        chips: ['내 예약 알려줘', '예약 가능한 시설 알려줘'],
    },
};

const TABS = [
    { key: 'ai', label: 'AI 서비스', icon: 'fa-robot' },
    { key: 'resident', label: '입주민 채팅방', icon: 'fa-comment-dots' },
    { key: 'inquiry', label: '문의하기', icon: 'fa-key' },
];

let nextId = 1;
const newId = () => nextId++;

const initialChats = () => ({
    visitor: { sessionId: null, messages: [{ id: newId(), role: 'bot', text: MODES.visitor.greeting }] },
    member: { sessionId: null, messages: [{ id: newId(), role: 'bot', text: MODES.member.greeting }] },
});

const formatResult = (r) => {
    const when = r?.reservationDate && r?.startTime ? ` (${r.reservationDate} ${r.startTime}~${r.endTime ?? ''})` : '';
    if (r?.status === 'CONFIRMED') return `예약이 확정되었어요.${when}`;
    if (r?.status === 'CANCELLED') return `예약이 취소되었어요.${when}`;
    return '요청이 처리되었어요.';
};

const AiBotWidget = () => {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState('ai');          // ai | resident | inquiry
    const [view, setView] = useState('home');      // AI 서비스 탭 안: home | visitor | member
    const [chats, setChats] = useState(initialChats);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bodyRef = useRef(null);

    const isChatView = tab === 'ai' && view !== 'home';
    const current = view !== 'home' ? chats[view] : null;

    // 새 메시지가 생기면 맨 아래로 스크롤
    useEffect(() => {
        if (bodyRef.current) {
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
    }, [chats, tab, view, loading, open]);

    const updateChat = (key, updater) => {
        setChats((prev) => ({ ...prev, [key]: updater(prev[key]) }));
    };

    const addMessage = (key, message) => {
        updateChat(key, (chat) => ({ ...chat, messages: [...chat.messages, { id: newId(), ...message }] }));
    };

    const setPendingState = (key, messageId, state) => {
        updateChat(key, (chat) => ({
            ...chat,
            messages: chat.messages.map((m) =>
                m.id === messageId ? { ...m, pending: { ...m.pending, state } } : m
            ),
        }));
    };

    const errorText = (err) => {
        if (err.code === 'ECONNABORTED') return '응답이 너무 오래 걸리고 있어요. 잠시 후 다시 시도해 주세요.';
        const data = err.response?.data;
        if (err.response?.status === 503 || data?.code === 'AI_UNAVAILABLE') {
            return 'AI가 지금은 응답하지 못해요. 잠시 후 다시 시도해 주세요.';
        }
        return data?.message || '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';
    };

    const send = async (text) => {
        const key = view;
        const message = (text ?? input).trim();
        if (!message || loading || tab !== 'ai' || key === 'home') return;

        if (key === 'member' && !getToken()) {
            addMessage(key, { role: 'bot', text: '입주민 도우미는 로그인이 필요해요.', needLogin: true });
            return;
        }

        addMessage(key, { role: 'user', text: message });
        setInput('');
        setLoading(true);

        try {
            const body = { message };
            const sessionId = chats[key].sessionId;
            if (sessionId) body.sessionId = sessionId;

            // 공개 채팅은 토큰 없이(만료된 토큰이 있으면 401이 날 수 있음), 회원 채팅은 JWT와 함께
            const http = key === 'member' ? client : axios;
            const url = key === 'member' ? '/api/community/ai/member/chat' : '/api/community/ai/public/chat';
            const res = await http.post(url, body, { timeout: 120000 });

            const { answer, sessionId: newSessionId, pendingAction } = res.data;
            updateChat(key, (chat) => ({
                ...chat,
                sessionId: newSessionId || chat.sessionId,
                messages: [
                    ...chat.messages,
                    {
                        id: newId(),
                        role: 'bot',
                        text: answer,
                        pending: pendingAction ? { ...pendingAction, state: 'idle' } : null,
                    },
                ],
            }));
        } catch (err) {
            if (key === 'member' && err.response?.status === 401) {
                clearAuth();
                addMessage(key, { role: 'bot', text: '로그인이 만료되었어요. 다시 로그인해 주세요.', needLogin: true });
            } else {
                addMessage(key, { role: 'bot', text: errorText(err) });
            }
        } finally {
            setLoading(false);
        }
    };

    // 확인 버튼: 서버가 대기 요청을 꺼내 실제 예약/취소를 실행
    const confirm = async (messageId, actionId) => {
        setPendingState('member', messageId, 'loading');
        try {
            const res = await client.post(`/api/community/ai/${actionId}/confirm`, null, { timeout: 30000 });
            setPendingState('member', messageId, 'done');
            addMessage('member', { role: 'bot', text: formatResult(res.data) });
        } catch (err) {
            setPendingState('member', messageId, 'failed');
            const status = err.response?.status;
            const reason = status === 404
                ? '요청이 만료되었거나 이미 처리되었어요.'
                : (err.response?.data?.message || '요청을 처리하지 못했어요.');
            addMessage('member', { role: 'bot', text: `${reason}\n다시 요청해 주세요.` });
        }
    };

    const reject = (messageId) => {
        setPendingState('member', messageId, 'rejected');
        addMessage('member', { role: 'bot', text: '요청을 취소했어요. 필요하면 다시 말씀해 주세요.' });
    };

    const onKeyDown = (e) => {
        // 한글 입력(IME) 조합 중 Enter는 무시해서 두 번 전송되는 것을 막는다
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
        }
    };

    const goHome = () => {
        setTab('ai');
        setView('home');
    };

    const renderPending = (msg) => {
        const p = msg.pending;
        if (!p) return null;
        const stateLabel = {
            loading: '처리 중...',
            done: '처리 완료',
            rejected: '취소됨',
            failed: '처리 실패',
        }[p.state];
        return (
            <div className={styles.pending}>
                <div className={styles.pendingSummary}>{p.summary}</div>
                {p.state === 'idle' ? (
                    <div className={styles.pendingButtons}>
                        <button type="button" className={styles.confirmBtn} onClick={() => confirm(msg.id, p.actionId)}>확인</button>
                        <button type="button" className={styles.rejectBtn} onClick={() => reject(msg.id)}>아니요</button>
                    </div>
                ) : (
                    <div className={styles.pendingState}>{stateLabel}</div>
                )}
            </div>
        );
    };

    const renderHome = () => (
        <div className={styles.welcome}>
            <div className={styles.welcomeLogo}><i className="fas fa-home"></i> TRUSTAY</div>
            <p className={styles.welcomeText}>
                안녕하세요!<br />
                <span className={styles.accent}>TRUSTAY</span> 커뮤니티 존에<br />
                오신 걸 환영합니다!
            </p>
            <p className={styles.welcomeAsk}>▶ 어떤 서비스가 필요하신가요?</p>
            <button type="button" className={styles.modeBtn} onClick={() => setView('visitor')}>{MODES.visitor.label}</button>
            <button type="button" className={styles.modeBtn} onClick={() => setView('member')}>{MODES.member.label}</button>
            <button type="button" className={styles.modeBtn} onClick={() => setTab('inquiry')}>관리자에게 문의하기</button>
        </div>
    );

    const renderChat = () => (
        <>
            {current.messages.map((msg) => (
                <div key={msg.id} className={msg.role === 'user' ? styles.rowUser : styles.rowBot}>
                    {msg.role === 'bot' && (
                        <span className={styles.avatar}><i className="fas fa-comment-dots"></i></span>
                    )}
                    <div className={msg.role === 'user' ? styles.bubbleUser : styles.bubbleBot}>
                        {msg.text}
                        {renderPending(msg)}
                        {msg.needLogin && (
                            <button type="button" className={styles.loginBtn} onClick={() => { setOpen(false); navigate('/login'); }}>
                                로그인하러 가기
                            </button>
                        )}
                    </div>
                </div>
            ))}
            {loading && (
                <div className={styles.rowBot}>
                    <span className={styles.avatar}><i className="fas fa-comment-dots"></i></span>
                    <div className={styles.bubbleBot}>
                        <span className={styles.typing}><i></i><i></i><i></i></span>
                    </div>
                </div>
            )}
            {current.messages.length <= 1 && !loading && (
                <div className={styles.chips}>
                    {MODES[view].chips.map((c) => (
                        <button key={c} type="button" className={styles.chip} onClick={() => send(c)}>{c}</button>
                    ))}
                </div>
            )}
        </>
    );

    const renderInquiry = () => (
        <div className={styles.placeholder}>
            <i className="fas fa-key"></i>
            <p>관리자 문의는 준비 중이에요.</p>
        </div>
    );

    return (
        <>
            {!open && (
                <button type="button" className={styles.launcher} onClick={() => setOpen(true)} aria-label="TRUSTY BOT 열기">
                    <i className="fas fa-comment-dots"></i>
                </button>
            )}

            {open && (
                <div className={styles.panel} role="dialog" aria-label="TRUSTY BOT">
                    <div className={styles.header}>
                        <h3 className={styles.title} onClick={goHome}>TRUSTY BOT</h3>
                        <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="닫기">
                            <i className="fas fa-times"></i>
                        </button>
                    </div>

                    <div className={styles.body} ref={bodyRef}>
                        {tab === 'ai' && (view === 'home' ? renderHome() : renderChat())}
                        {tab === 'resident' && <ResidentChatRoom />}
                        {tab === 'inquiry' && renderInquiry()}
                    </div>

                    {isChatView && (
                        <div className={styles.inputRow}>
                            <input
                                type="text"
                                className={styles.input}
                                value={input}
                                placeholder={MODES[view].placeholder}
                                disabled={loading}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={onKeyDown}
                                maxLength={1000}
                            />
                            <button
                                type="button"
                                className={styles.send}
                                disabled={loading || !input.trim()}
                                onClick={() => send()}
                                aria-label="전송"
                            >
                                <i className="fas fa-paper-plane"></i>
                            </button>
                        </div>
                    )}

                    <div className={styles.tabs}>
                        {TABS.map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                className={`${styles.tab} ${tab === t.key ? styles.tabActive : ''}`}
                                onClick={() => setTab(t.key)}
                            >
                                {t.key === 'ai'
                                    ? <AiServiceIcon className={styles.tabSvg} />
                                    : <i className={`fas ${t.icon}`}></i>}
                                <span>{t.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
};

export default AiBotWidget;
