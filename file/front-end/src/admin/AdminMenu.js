export const AdminMenu = [
    {
        title: '회원 관리',
        items: [
            { label: '회원 목록', path: '/admin/member' },
        ],
    },
    {
        title: '주거 관리',
        items: [
            { label: '매물 관리', path: '/admin/housing' },
        ],
    },
    {
        title: '계약 관리',
        items: [
            { label: '계약 목록 및 현황', path: '/admin/conListStatus' },
            { label: '계약별 진행현황',   path: '/admin/conStatus' },
            { label: '계약 금액 관리',    path: '/admin/conAmount' },
            { label: '매출 통계',         path: '/admin/saleStats' },
        ],
    },
    {
        title: '운영 모니터링',
        items: [
            { label: '실시간 모니터링',  path: '/admin/monitor/live' },
            { label: '운영 대시보드',    path: '/admin/monitor/ops' },
            { label: '주간/월간 리포트', path: '/admin/monitor/report' },
        ],
    },
    {
        title: '커뮤니티',
        items: [
            { label: '공지사항',       path: '/admin/notice' },
            { label: '공용 시설 관리', path: '/admin/facilities' },
            { label: '예약 현황',      path: '/admin/reservation' },
            { label: '알림 목록', path: '/admin/notification'}
        ],
    },
];