import React, { useState } from 'react';
import axios from 'axios';
import styles from './TotalAmountPopup.module.css';

// 5000000 → '5,000,000원'
const won = (n) => (n === null || n === undefined || n === '' ? '-' : `${Number(n).toLocaleString()}원`);

// 오늘을 '2026년 11월 04일 (수)' 모양으로
const todayKr = () => {
    const d = new Date();
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}년 ${mm}월 ${dd}일 (${days[d.getDay()]})`;
};

// 결제 팝업 (카카오페이 결제 확인 → 결제 완료 / 실패)
//
// 결제 흐름 (백엔드 KakaoPayController)
//   1) 'pay' 클릭 → POST /api/payments/kakao/ready { billId } → 카카오 결제창 주소를 받아 그 주소로 이동
//   2) 카카오 결제창에서 결제 → 카카오가 /payments/kakao/success?paymentId=..&pg_token=.. 으로 돌려보냄
//      (application.yaml의 kakaopay.approval-url) → KakaoPayReturn이 /mypage/total-amount 로 넘겨 줌
//   3) 돌아온 화면(TotalAmountTab)이 approve를 호출하고, 이 팝업을 result 화면으로 다시 띄움
//
// 쓰는 곳에서 넘겨줄 것
//   bill    : 결제할 청구서 { billId, totalAmount } (결과 화면만 띄울 때는 null)
//   result  : (선택) 'success' | 'fail' - 값이 있으면 결제 확인 없이 바로 결과 화면
//   onClose : 팝업 닫기
//   onPaid  : (선택) 결제 성공 후 [확인]을 눌렀을 때 실행
const TotalAmountPopup = ({ bill, result: firstResult = null, onClose, onPaid }) => {
    const [view, setView] = useState(firstResult ? 'result' : 'confirm');   // 'confirm' 결제 확인 / 'result' 결제 결과
    const [result, setResult] = useState(firstResult);                      // 'success' | 'fail'
    const [sending, setSending] = useState(false);                          // 요청 중 (중복 클릭·팝업 닫기 막기)

    // 'pay' 클릭
    // (로그인 토큰은 main.jsx의 axios 설정이 자동으로 붙여 줌)
    const handlePay = async () => {
        if (sending) return;
        setSending(true);

        try {
            // 결제 준비 → 카카오 결제창으로 이동 (PC / 모바일 주소 구분)
            const res = await axios.post('/api/payments/kakao/ready', { billId: bill.billId });
            const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
            window.location.href = mobile ? res.data.redirectMobileUrl : res.data.redirectPcUrl;
            // 이동하는 동안 버튼은 계속 막아 둠 (sending을 풀지 않음)
        } catch (err) {
            console.error('결제 준비 실패:', err);
            setResult('fail');
            setView('result');
            setSending(false);
        }
    };

    // [확인] → 결제 성공이면 부모에게 알리고 닫기
    const handleOk = () => {
        if (result === 'success') onPaid?.(bill?.billId);
        onClose();
    };

    // 바깥(어두운 곳) 클릭: 요청 중이면 무시, 결과 화면에서는 [확인]과 같게 처리
    const handleBackdrop = () => {
        if (sending) return;
        if (view === 'result') handleOk();
        else onClose();
    };

    return (
        <div className={styles.backdrop} onClick={handleBackdrop}>
            <div className={`${styles.popup} ${view === 'confirm' ? styles.confirmPop : styles.resultPop}`}
                 onClick={e => e.stopPropagation()}>

                {view === 'confirm' && (
                    <div className={styles.confirm}>
                        <p className={styles.question}>결제 하시겠습니까?</p>
                        <p className={styles.amount}>납부 금액 {won(bill.totalAmount)}</p>
                        <p className={styles.date}>결제 일시 : {todayKr()}</p>

                        <button type="button" className={styles.kakaoBtn} onClick={handlePay} disabled={sending}>
                            {/* 카카오 말풍선 아이콘 */}
                            <svg width="23" height="19" viewBox="0 0 24 22" preserveAspectRatio="none" aria-hidden="true">
                                <path fill="#000" d="M12 0C5.37 0 0 4.2 0 9.4c0 3.37 2.24 6.33 5.6 8l-1.2 4.2c-.1.35.3.63.6.43l5.4-3.6c.52.06 1.05.09 1.6.09 6.63 0 12-4.2 12-9.4S18.63 0 12 0z" />
                            </svg>
                            <span>pay</span>
                        </button>
                    </div>
                )}

                {view === 'result' && (
                    <>
                        <p className={styles.msg}>
                            {result === 'success' ? '결제가 완료되었습니다.' : '결제가 실패되었습니다.'}
                        </p>
                        <button type="button" className={styles.okBtn} onClick={handleOk}>확인</button>
                    </>
                )}
            </div>
        </div>
    );
};

export default TotalAmountPopup;