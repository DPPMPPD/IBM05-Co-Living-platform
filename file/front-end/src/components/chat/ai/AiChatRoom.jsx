import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import client, { clearAuth, getToken } from '../../../api/client';
import styles from './AiChatRoom.module.css';

// TRUSTY CHAT 오버레이 안의 AI 챗봇 화면
//  - visitor : 예비 입주민 도우미 AI 챗봇 (공개 채팅, 토큰 없이 호출)
//  - member  : 입주민 도우미 AI 챗봇 (로그인 필요, 예약/취소는 확인 버튼을 눌러야 실행됨)
// 헤더/푸터는 ChatOverlay 것을 그대로 쓰고, 이 컴포넌트는 본문(메시지 목록 + 입력창)만 그린다.

const MODES = {
    visitor: {
        label: '예비 입주민 도우미 AI 챗봇',
        greeting: '안녕하세요! 입주 도우미 Trusty입니다.\n입주 조건이나 절차를 편하게 물어보세요.',
        placeholder: '입주 조건이나 절차를 물어보세요',
        chips: ['입주 절차가 궁금해요', '입주 조건을 정리해 주세요'],
        url: '/api/community/ai/public/chat',
    },
    member: {
        label: '입주민 도우미 AI 챗봇',
        greeting: '안녕하세요, 입주민 도우미 Trusty입니다.\n공용시설 예약과 취소를 도와드릴게요.',
        placeholder: '무엇이든 물어보세요',
        chips: ['내 예약 알려줘', '예약 가능한 시설 알려줘'],
        url: '/api/community/ai/member/chat',
    },
};

// 메시지 id: 새로고침 후 복원된 메시지와 겹치지 않도록 시간값에서 시작한다.
let idSeq = Date.now();
const newId = () => ++idSeq;

const storageKey = (mode) => `aiChat:${mode}`;

const freshChat = (mode) => ({
    sessionId: null,
    messages: [{ id: newId(), role: 'bot', text: MODES[mode].greeting }],
});

// 오버레이를 닫았다 열어도 대화가 이어지도록 sessionStorage에 보관한다.
const loadChat = (mode) => {
    try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey(mode)));
        if (saved && Array.isArray(saved.messages) && saved.messages.length > 0) {
            return {
                sessionId: saved.sessionId || null,
                // 처리 중이던 확인 버튼이 남아 있으면 실패로 정리한다.
                messages: saved.messages.map((m) =>
                    m.pending?.state === 'loading' ? { ...m, pending: { ...m.pending, state: 'failed' } } : m
                ),
            };
        }
    } catch { /* noop */ }
    return freshChat(mode);
};

const formatResult = (r) => {
    const when = r?.reservationDate && r?.startTime ? ` (${r.reservationDate} ${r.startTime}~${r.endTime ?? ''})` : '';
    if (r?.status === 'CONFIRMED') return `예약이 확정되었어요.${when}`;
    if (r?.status === 'CANCELLED') return `예약이 취소되었어요.${when}`;
    return '요청이 처리되었어요.';
};

const won = (n) => (typeof n === 'number' ? `${n.toLocaleString('ko-KR')}원` : '-');

const errorText = (err) => {
    if (err.code === 'ECONNABORTED') return '응답이 너무 오래 걸리고 있어요. 잠시 후 다시 시도해 주세요.';
    const data = err.response?.data;
    if (err.response?.status === 503 || data?.code === 'AI_UNAVAILABLE') {
        return 'AI가 지금은 응답하지 못해요. 잠시 후 다시 시도해 주세요.';
    }
    return data?.message || '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';
};

const AiChatRoom = ({ mode, onNeedLogin, onOpenRoom }) => {
    const config = MODES[mode];
    const [chat, setChat] = useState(() => loadChat(mode));
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bodyRef = useRef(null);

    // 대화 저장
    useEffect(() => {
        try { sessionStorage.setItem(storageKey(mode), JSON.stringify(chat)); } catch { /* noop */ }
    }, [chat, mode]);

    // 새 메시지가 생기면 맨 아래로 스크롤
    useEffect(() => {
        if (bodyRef.current) {
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
    }, [chat, loading]);

    // 로그인/로그아웃(계정 변경) 시 입주민 대화는 비운다. 다른 계정의 대화가 보이지 않도록.
    useEffect(() => {
        if (mode !== 'member') return undefined;
        const onAuthChange = () => setChat(freshChat('member'));
        window.addEventListener('auth-change', onAuthChange);
        return () => window.removeEventListener('auth-change', onAuthChange);
    }, [mode]);

    const addMessage = (message) => {
        setChat((prev) => ({ ...prev, messages: [...prev.messages, { id: newId(), ...message }] }));
    };

    const setPendingState = (messageId, state) => {
        setChat((prev) => ({
            ...prev,
            messages: prev.messages.map((m) =>
                m.id === messageId ? { ...m, pending: { ...m.pending, state } } : m
            ),
        }));
    };

    const send = async (text) => {
        const message = (text ?? input).trim();
        if (!message || loading) return;

        if (mode === 'member' && !getToken()) {
            addMessage({ role: 'bot', text: '입주민 도우미는 로그인이 필요해요.', needLogin: true });
            return;
        }

        addMessage({ role: 'user', text: message });
        setInput('');
        setLoading(true);

        try {
            const body = { message };
            if (chat.sessionId) body.sessionId = chat.sessionId;

            // 공개 채팅은 토큰 없이(만료된 토큰이 있으면 401이 날 수 있음), 입주민 채팅은 JWT와 함께
            const http = mode === 'member' ? client : axios;
            const res = await http.post(config.url, body, { timeout: 120000 });

            const { answer, sessionId, pendingAction, rooms } = res.data;
            setChat((prev) => ({
                sessionId: sessionId || prev.sessionId,
                messages: [
                    ...prev.messages,
                    {
                        id: newId(),
                        role: 'bot',
                        text: answer,
                        pending: pendingAction ? { ...pendingAction, state: 'idle' } : null,
                        rooms: Array.isArray(rooms) && rooms.length > 0 ? rooms : null,
                    },
                ],
            }));
        } catch (err) {
            if (mode === 'member' && err.response?.status === 401) {
                clearAuth();
                addMessage({ role: 'bot', text: '로그인이 만료되었어요. 다시 로그인해 주세요.', needLogin: true });
            } else {
                addMessage({ role: 'bot', text: errorText(err) });
            }
        } finally {
            setLoading(false);
        }
    };

    // 확인 버튼: 서버가 대기 요청을 꺼내 실제 예약/취소를 실행
    const confirm = async (messageId, actionId) => {
        setPendingState(messageId, 'loading');
        try {
            const res = await client.post(`/api/community/ai/${actionId}/confirm`, null, { timeout: 30000 });
            setPendingState(messageId, 'done');
            addMessage({ role: 'bot', text: formatResult(res.data) });
        } catch (err) {
            setPendingState(messageId, 'failed');
            const status = err.response?.status;
            const reason = status === 404
                ? '요청이 만료되었거나 이미 처리되었어요.'
                : (err.response?.data?.message || '요청을 처리하지 못했어요.');
            addMessage({ role: 'bot', text: `${reason}\n다시 요청해 주세요.` });
        }
    };

    const reject = (messageId) => {
        setPendingState(messageId, 'rejected');
        addMessage({ role: 'bot', text: '요청을 취소했어요. 필요하면 다시 말씀해 주세요.' });
    };

    const onKeyDown = (e) => {
        // 한글 입력(IME) 조합 중 Enter는 무시해서 두 번 전송되는 것을 막는다
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
        }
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

    // 공실 검색 결과: 방 카드 + 방 상세(계약 진행) 페이지로 이동하는 버튼
    const renderRooms = (msg) => {
        if (!msg.rooms) return null;
        return (
            <div className={styles.rooms}>
                {msg.rooms.map((r) => (
                    <div key={`${r.buildingId}-${r.roomId}`} className={styles.roomCard}>
                        <div className={styles.roomTitle}>{r.buildingName} {r.roomNumber}호</div>
                        {r.region && <div className={styles.roomMeta}>{r.region}</div>}
                        <div className={styles.roomMeta}>
                            보증금 {won(r.deposit)} · 월세 {won(r.monthlyRent)} · 관리비 {won(r.managementFee)}
                        </div>
                        <button type="button" className={styles.roomBtn} onClick={() => onOpenRoom?.(r)}>
                            방 보러 가기
                        </button>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className={styles.room}>
            <div className={styles.modeTitle}>{config.label}</div>

            <div className={styles.body} ref={bodyRef}>
                {chat.messages.map((msg) => (
                    <div key={msg.id} className={msg.role === 'user' ? styles.rowUser : styles.rowBot}>
                        {msg.role === 'bot' && (
                            <span className={styles.avatar}><i className="fas fa-comment-dots"></i></span>
                        )}
                        <div className={msg.role === 'user' ? styles.bubbleUser : styles.bubbleBot}>
                            {msg.text}
                            {renderPending(msg)}
                            {renderRooms(msg)}
                            {msg.needLogin && (
                                <button type="button" className={styles.loginBtn} onClick={() => onNeedLogin?.()}>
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

                {chat.messages.length <= 1 && !loading && (
                    <div className={styles.chips}>
                        {config.chips.map((c) => (
                            <button key={c} type="button" className={styles.chip} onClick={() => send(c)}>{c}</button>
                        ))}
                    </div>
                )}
            </div>

            <div className={styles.inputRow}>
                <input
                    type="text"
                    className={styles.input}
                    value={input}
                    placeholder={config.placeholder}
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
        </div>
    );
};

export default AiChatRoom;
