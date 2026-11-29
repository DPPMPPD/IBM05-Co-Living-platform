import React from 'react'; 

// Banner Two
import BannerPhoneIcon from '../../../public/assets/images/icons/phone.svg'
export const bannerTwoContent = {
    title: '모든 공간에는 ',
    boldTitle: '가능성이 담겨있습니다',
    desc: '부동산의 힘을 여세요. 당신의 부동산 꿈을 현실로 만들어 드립니다. 지금 바로 완벽한 공간을 찾아보세요.',
    icon: BannerPhoneIcon,
    text: '도움이 필요하세요?',
    number: '02-1234-5678',
    numberLink: 'tel:'
}


// Service Section Data 
import ServiceIcon1 from '../../../public/assets/images/icons/service1.svg'
import ServiceIcon2 from '../../../public/assets/images/icons/service2.svg'
import ServiceIcon3 from '../../../public/assets/images/icons/service3.svg'
export const services = [
    {
        icon: ServiceIcon1,
        title: '프레스티지 관리',
        text: '매물 256건',
        btnText: '자세히 보기',
        btnLink: '/about-us'
    },
    {
        icon: ServiceIcon2,
        title: '프라임 투자',
        text: '매물 631건',
        btnText: '자세히 보기',
        btnLink: '/about-us'
    },
    {
        icon: ServiceIcon3,
        title: '신속 주택 매매',
        text: '매물 256건',
        btnText: '자세히 보기',
        btnLink: '/about-us'
    },
]


// About Two Data
export const checkLists = [
    {
        icon: <i className="fas fa-check"></i>,
        text: '프레스티지 부동산 관리, 꿈의 집이 기다립니다'
    },
    {
        icon: <i className="fas fa-check"></i>,
        text: '부동산은 매매, 임대를 아우르는 방대한 산업입니다'
    },
    {
        icon: <i className="fas fa-check"></i>,
        text: '전문적인 부동산 서비스로 최적의 공간을 제공합니다'
    },
]

import AboutTwoImg from '../../../public/assets/images/thumbs/about-two-img.png'
export const aboutTwoRight = {
    thumb: AboutTwoImg,
    title: '부동산 관리',
    date: '2024년 10월 19일'
}


// Floor Plan
export const floorTabLists= [ 
    {
        text: 1
    },
    {
        text: 2
    },
    {
        text: 3
    },
    {
        text: 4
    },
    {
        text: 5
    },
    {
        text: 6
    },
]

// Floor Plan Tab Panels
export const floorTabPanels= [
    {
        id: '1',
        floorPlanLists: [
            {
                text: '방 수',
                number: '04',
            },
            {
                text: '욕실',
                number: '04',
            },
            {
                text: '총 면적 (㎡)',
                number: '13,002',
            },
            {
                text: '주차',
                number: '05',
            },
            {
                text: '총 가격',
                number: '₩2,306만',
            },
        ]
    },
    {
        id: '2',
        floorPlanLists: [
            {
                text: '방 수',
                number: '06',
            },
            {
                text: '욕실',
                number: '06',
            },
            {
                text: '총 면적 (㎡)',
                number: '15,000',
            },
            {
                text: '주차',
                number: '07',
            },
            {
                text: '총 가격',
                number: '₩2,504만',
            },
        ]
    },
    {
        id: '3',
        floorPlanLists: [
            {
                text: '방 수',
                number: '03',
            },
            {
                text: '욕실',
                number: '03',
            },
            {
                text: '총 면적 (㎡)',
                number: '11,355',
            },
            {
                text: '주차',
                number: '03',
            },
            {
                text: '총 가격',
                number: '₩1,323만',
            },
        ]
    },
    {
        id: '4',
        floorPlanLists: [
            {
                text: '방 수',
                number: '06',
            },
            {
                text: '욕실',
                number: '06',
            },
            {
                text: '총 면적 (㎡)',
                number: '15,281',
            },
            {
                text: '주차',
                number: '07',
            },
            {
                text: '총 가격',
                number: '₩2,504만',
            },
        ]
    },
    {
        id: '5',
        floorPlanLists: [
            {
                text: '방 수',
                number: '05',
            },
            {
                text: '욕실',
                number: '05',
            },
            {
                text: '총 면적 (㎡)',
                number: '18,512',
            },
            {
                text: '주차',
                number: '08',
            },
            {
                text: '총 가격',
                number: '₩1,723만',
            },
        ]
    },
    {
        id: '5',
        floorPlanLists: [
            {
                text: '방 수',
                number: '08',
            },
            {
                text: '욕실',
                number: '08',
            },
            {
                text: '총 면적 (㎡)',
                number: '32,256',
            },
            {
                text: '주차',
                number: '10',
            },
            {
                text: '총 가격',
                number: '₩5,453만',
            },
        ]
    },
]


// Gallery Data
import galleryImage1 from '../../../public/assets/images/thumbs/gallery-img1.png'
import galleryImage2 from '../../../public/assets/images/thumbs/gallery-img2.png'
import galleryImage3 from '../../../public/assets/images/thumbs/gallery-img3.png'
import galleryImage4 from '../../../public/assets/images/thumbs/gallery-img4.png'
export const galleries= [
    {
        image: galleryImage1,
        link: 'galleryImage1',
        icon: <i className="fas fa-expand-alt"></i>
    },
    {
        image: galleryImage2,
        link: 'galleryImage2',
        icon: <i className="fas fa-expand-alt"></i>
    },
    {
        image: galleryImage3,
        link: 'galleryImage3',
        icon: <i className="fas fa-expand-alt"></i>
    },
    {
        image: galleryImage4,
        link: 'galleryImage4',
        icon: <i className="fas fa-expand-alt"></i>
    },
]


// Counter Two Data
export const counters= [
    {
        number: '200+',
        text: '팀 멤버'
    },
    {
        number: '20+',
        text: '수상 경력'
    },
    {
        number: '10k+',
        text: '완료 프로젝트'
    },
    {
        number: '900+',
        text: '고객 리뷰'
    },
]


// Apartment Table Data
export const apartmentThs= [
    {
        heading: '층 번호',
    },
    {
        heading: '욕실',
    },
    {
        heading: '방 수',
    },
    {
        heading: '총 면적 (㎡)',
    },
    {
        heading: '가격',
    },
    {
        heading: '상세보기',
    }
]
export const apartmentTds= [
    {
        no: '1층',
        bathroom: '02',
        rooms: '04',
        area: '2000',
        pricing: '₩1,200만',
        action: '자세히 보기',
        actionLink: '/property',
    },
    {
        no: '3층',
        bathroom: '04',
        rooms: '05',
        area: '1200',
        pricing: '₩3,600만',
        action: '자세히 보기',
        actionLink: '/property',
    },
    {
        no: '5층',
        bathroom: '02',
        rooms: '06',
        area: '1464',
        pricing: '₩5,200만',
        action: '자세히 보기',
        actionLink: '/property',
    },
    {
        no: '7층',
        bathroom: '06',
        rooms: '08',
        area: '2000',
        pricing: '₩8,200만',
        action: '자세히 보기',
        actionLink: '/property',
    },
]




