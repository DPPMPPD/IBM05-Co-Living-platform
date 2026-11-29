import React from 'react';

// 'AI 서비스' 탭 아이콘 (시안과 같은 비율 30x28의 SVG)
// 연보라 둥근 사각형 + 흰색 둥근 얼굴 + 눈 + 미소
const AiServiceIcon = ({ className }) => (
    <svg className={className} viewBox="0 0 30 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <rect x="0" y="0" width="30" height="28" rx="5" fill="#9B8EC7" />
        <rect x="6" y="7" width="18" height="12" rx="5.5" fill="#ffffff" />
        <ellipse cx="11.8" cy="12.4" rx="0.95" ry="1.3" fill="#9B8EC7" />
        <ellipse cx="18.2" cy="12.4" rx="0.95" ry="1.3" fill="#9B8EC7" />
        <path d="M12.4 15.3 Q15 17.4 17.6 15.3" fill="none" stroke="#9B8EC7" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
);

export default AiServiceIcon;
