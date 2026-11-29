import { Navigate, useLocation, useParams } from 'react-router-dom';

// 카카오페이 결제창에서 돌아오는 주소 → 청구 내역 화면으로 넘겨 주기
//
// 백엔드(contract-service application.yaml)의 돌아오는 주소
//   approval-url : /payments/kakao/success?paymentId=..&pg_token=..
//   cancel-url   : /payments/kakao/cancel?paymentId=..
//   fail-url     : /payments/kakao/fail?paymentId=..
// → /mypage/total-amount?kakao=success&paymentId=..&pg_token=.. 로 바꿔서 이동
//   (승인 API 호출과 결과 팝업은 TotalAmountTab이 처리)
const KakaoPayReturn = () => {
    const { result } = useParams();          // success | cancel | fail
    const { search } = useLocation();

    const q = new URLSearchParams(search);
    q.set('kakao', ['success', 'cancel', 'fail'].includes(result) ? result : 'fail');

    return <Navigate to={`/mypage/total-amount?${q.toString()}`} replace />;
};

export default KakaoPayReturn;