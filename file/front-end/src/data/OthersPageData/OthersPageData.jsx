import React from 'react';

// ============================== Property Sidebar Page Data Start ==============================
export const propertyTypes = [
    {
        text: '단독주택',
        value: 'Houses',
    },
    {
        text: '아파트',
        value: 'Apartments',
    },
    {
        text: '오피스',
        value: 'Office',
    },
    {
        text: '빌라',
        value: 'Villa',
    },
    {
        text: '단독가족주택',
        value: 'Single Family',
    },
    {
        text: '럭셔리 홈',
        value: 'Luxury Home',
    },
]

export const reasons = [
    {
        text: '매수',
        value: 'Buy',
    },
    {
        text: '임대',
        value: 'Rent',
    },
    {
        text: '매도',
        value: 'Sell',
    },
]

export const searchAmenities = [
    {
        text: '식기세척기'
    },
    {
        text: '바닥재'
    },
    {
        text: '인터넷'
    },
    {
        text: '붙박이장'
    },
    {
        text: '마트'
    },
    {
        text: '어린이 공간'
    },
]
export const priceRanges = [
    {
        text: '저가',
        value: 'Low Price'
    },
    {
        text: '중간',
        value: 'Medium Price'
    },
    {
        text: '고가',
        value: 'High Price'
    }
]
export const bedBaths = [
    {
        text: '1인실'
    },
    {
        text: '2인실'
    },
    {
        text: '3인실 이하'
    },
    {
        text: '5인실 이하'
    },
    {
        text: '마트'
    },
]

// ============================== Property Sidebar Page Data End ==============================


// ============================== Property Details Page Data Start ==============================
import propertyDetailsThumb1 from '../../../public/assets/images/thumbs/property-details-1.png';
import propertyDetailsThumb2 from '../../../public/assets/images/thumbs/property-details-2.png';
import propertyDetailsThumb3 from '../../../public/assets/images/thumbs/property-details-3.png';
import propertyDetailsThumb4 from '../../../public/assets/images/thumbs/property-details-4.png';
export const propertyDetailsThumbs = [
    {
        thumb: propertyDetailsThumb1
    },
    {
        thumb: propertyDetailsThumb2
    },
    {
        thumb: propertyDetailsThumb3
    },
    {
        thumb: propertyDetailsThumb4
    },
]

import amenitiesIcon1 from '../../../public/assets/images/icons/amenities1.svg';
import amenitiesIcon2 from '../../../public/assets/images/icons/amenities2.svg';
import amenitiesIcon3 from '../../../public/assets/images/icons/amenities3.svg';
import amenitiesIcon4 from '../../../public/assets/images/icons/amenities4.svg';
import amenitiesIcon5 from '../../../public/assets/images/icons/amenities5.svg';
import amenitiesIcon6 from '../../../public/assets/images/icons/amenities6.svg';
export const propertyDetailsAmenities = [
    {
        icon: amenitiesIcon1,
        text: "방",
        title: "방 4개"
    },
    {
        icon: amenitiesIcon2,
        text: "침실",
        title: "침실 3개"
    },
    {
        icon: amenitiesIcon3,
        text: "욕실",
        title: "욕실 2개"
    },
    {
        icon: amenitiesIcon4,
        text: "공간",
        title: "공간 3개"
    },
    {
        icon: amenitiesIcon5,
        text: "크기",
        title: "94.7㎡"
    },
    {
        icon: amenitiesIcon6,
        text: " 매물 유형 ",
        title: "아파트"
    },
]

export const featureLists = [
    {
        icon: <i className="fas fa-check"></i>,
        text: '드림 부동산 솔루션'
    },
    {
        icon: <i className="fas fa-check"></i>,
        text: '프레스티지 부동산 관리'
    },
    {
        icon: <i className="fas fa-check"></i>,
        text: '안전한 부동산 파트너'
    },
    {
        icon: <i className="fas fa-check"></i>,
        text: '글로벌 부동산 투자'
    },
    {
        icon: <i className="fas fa-check"></i>,
        text: '미래로 가는 문'
    },
    {
        icon: <i className="fas fa-check"></i>,
        text: '경험으로 안내하는 집 찾기'
    },
]

export const addressContents = [
    {
        text: '주소',
        title: '서울특별시 강남구 테헤란로 123'
    },
    {
        text: '우편번호',
        title: '06234'
    }
]

// Common Sidebar Data
export const categoryLists = [
    {
        link: '/blog',
        text: '프라임 투자',
        number: '(1)'
    },
    {
        link: '/blog',
        text: '프로홈 파인더스',
        number: '(8)'
    },
    {
        link: '/blog',
        text: '스마트하우스 에이전시',
        number: '(3)'
    },
    {
        link: '/blog',
        text: '안전한 부동산 파트너',
        number: '(5)'
    },
]

import SidebarPropertyImg1 from '../../../public/assets/images/thumbs/properties-1.png';
import SidebarPropertyImg2 from '../../../public/assets/images/thumbs/properties-2.png';
import SidebarPropertyImg3 from '../../../public/assets/images/thumbs/properties-3.png';
import SidebarPropertyImg4 from '../../../public/assets/images/thumbs/properties-4.png';
import SidebarPropertyImg5 from '../../../public/assets/images/thumbs/properties-5.png';
import SidebarPropertyImg6 from '../../../public/assets/images/thumbs/properties-6.png';

export const sidebarProperties = [
    {
        link: '/property',
        image: SidebarPropertyImg1,
        text: '편안한 주택'
    },
    {
        link: '/property',
        image: SidebarPropertyImg2,
        text: '집 찾기 모험'
    },
    {
        link: '/property',
        image: SidebarPropertyImg3,
        text: '내 집 마련'
    },
    {
        link: '/property',
        image: SidebarPropertyImg4,
        text: '진짜 꿈'
    },
    {
        link: '/property',
        image: SidebarPropertyImg5,
        text: '새로운 문'
    },
    {
        link: '/property',
        image: SidebarPropertyImg6,
        text: '마음의 집'
    },
]

export const sidebarTags = [
    {
        text: '전체 프로젝트',
        link: '/blog'
    },
    {
        text: '파인더스',
        link: '/blog'
    },
    {
        text: '주택 매매',
        link: '/blog'
    },
    {
        text: '스위프트',
        link: '/blog'
    },
    {
        text: '안심 임대',
        link: '/blog'
    },
    {
        text: '생활',
        link: '/blog'
    },
]
// ============================== Property Details Page Data End ==============================


// ============================== Listing Page Data Start ==============================
export const addListings = [
    {
        link: '#basicInformation',
        text: '기본 정보'
    },
    {
        link: '#propertyGallery',
        text: '매물 갤러리'
    },
    {
        link: '#propertyInformation',
        text: '매물 정보'
    },
    {
        link: '#propertyContactDetails',
        text: '매물 연락처'
    },
]

export const addAmenities = [
    {
        text: '에어컨'
    },
    {
        text: '잔디밭'
    },
    {
        text: '수영장'
    },
    {
        text: '바베큐'
    },
    {
        text: '전자레인지'
    },
    {
        text: 'TV 케이블'
    },
    {
        text: '건조기'
    },
    {
        text: '야외 샤워'
    },
    {
        text: '세탁기'
    },
    {
        text: '헬스장'
    },
    {
        text: '냉장고'
    },
    {
        text: '와이파이'
    },
    {
        text: '세탁실'
    },
    {
        text: '사우나'
    },
    {
        text: '창문 커버링'
    },
]
// ============================== Listing Page Data End ==============================


// ============================== Map Location Page Data Start ==============================
export const mapLocations = [
    {
        id: 1,
        title: 'Alabama',
        mapLocationsCards: [
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
        ]
    },
    {
        id: 2,
        title: 'Boston',
        mapLocationsCards: [
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
        ]
    },
    {
        id: 3,
        title: 'North America',
        mapLocationsCards: [
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
            {
                title: 'New York',
                mapLocationsContacts: [
                    {
                        icon: <i className="fas fa-map-marker-alt"></i>,
                        title: 'Address',
                        address: ' 5816 S. Coulter Street Amarillo, TX 79119 '
                    },
                    {
                        icon: <i className="fas fa-phone"></i>,
                        title: 'Phone Number',
                        address: ' 012 345 678 9101 '
                    },
                ],
                mapLocationsButtons: [
                    {
                        link: '/contact',
                        text: 'Appointment',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                    {
                        link: 'https://www.google.com',
                        text: 'Website',
                        icon: <i className="fas fa-paper-plane"></i>
                    },
                ]           
            },
        ]
    },
]
// ============================== Map Location Page Data End ==============================


// ============================== Team Section Data Start ==============================
import teamImg1 from '../../../public/assets/images/thumbs/team1.png';
import teamImg2 from '../../../public/assets/images/thumbs/team2.png';
import teamImg3 from '../../../public/assets/images/thumbs/team3.png';

export const teams = [
    {
        thumb: teamImg1,
        name: 'Annette Black',
        designation: ' President of Sales ',
        shareIcon: <i className="fas fa-share-alt"></i>
    },  
    {
        thumb: teamImg2,
        name: 'Savannah Nguyen',
        designation: 'Manager of Sales',
        shareIcon: <i className="fas fa-share-alt"></i>
    },  
    {
        thumb: teamImg3,
        name: 'Bessie Cooper',
        designation: 'Director of Sales',
        shareIcon: <i className="fas fa-share-alt"></i>
    },  
]

// ============================== Team Section Data End ==============================



// ====================== Faq Page Counter Four Data Start ====================
import counterFourIcon1 from '../../../public/assets/images/icons/counter-four1.svg';
import counterFourIcon2 from '../../../public/assets/images/icons/counter-four2.svg';
import counterFourIcon3 from '../../../public/assets/images/icons/counter-four3.svg';
import counterFourIcon4 from '../../../public/assets/images/icons/counter-four4.svg';

export const counterFourContents = [
    {
        icon: counterFourIcon1,
        number: '800+',
        text: '행복한 고객'
    },
    {
        icon: counterFourIcon2,
        number: '440+',
        text: ' 완료 프로젝트 '
    },
    {
        icon: counterFourIcon3,
        number: '500k',
        text: '직원 수'
    },
    {
        icon: counterFourIcon4,
        number: '80+',
        text: ' 수상 경력 '
    },
]
// ====================== Faq Page Counter Four Data End ====================


// ========================= Checkout Page Data Start =========================
import paymentMethodImg1 from '../../../public/assets/images/thumbs/paypal.png';
import paymentMethodImg2 from '../../../public/assets/images/thumbs/visa.png';

export const paymentMethods = [
    {
        text: '직불카드 / 신용카드',
        img: paymentMethodImg1
    },
    {
        text: '페이팔',
        img: paymentMethodImg2
    },
]

// Bill Lists
export const billingLists = [
    {
        text: '맨해튼 3룸 × 2',
        amount: '321.95'
    },
    {
        text: 'OE 레플리카 휠 × 2',
        amount: ' ₩185,000 '
    },
    {
        text: '휠 베어링 리테이너 × 2',
        amount: ' ₩130,000'
    },
    {
        text: '배송 및 취급',
        amount: ' ₩15,000'
    },
    {
        text: '부가세',
        amount: ' ₩20,000'
    }
]
// ========================= Checkout Page Data End =========================


// ========================= Cart Page Data Start =========================
import cartThumb1 from '../../../public/assets/images/thumbs/property-1.png';
import cartThumb2 from '../../../public/assets/images/thumbs/property-2.png';
import cartThumb3 from '../../../public/assets/images/thumbs/property-3.png';
import cartThumb4 from '../../../public/assets/images/thumbs/property-4.png';

export const cartItems = [
    {
        thumb: cartThumb1,
        title: '강남 3룸 아파트',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 강남구 테헤란로 123',
        price: '85.10'
    },
    {
        thumb: cartThumb2,
        title: '마포 오피스텔',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 마포구 홍대입구로 45',
        price: '50.50'
    },
    {
        thumb: cartThumb3,
        title: '내 집 마련 여정',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 송파구 올림픽로 300',
        price: '45.80'
    },
    {
        thumb: cartThumb4,
        title: '서초 3룸 아파트',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 서초구 강남대로 150',
        price: '90.20'
    },
]
// ========================= Cart Page Data End =========================


// ========================= Account Page Data Start =========================
export const accountTabs = [
    {
        icon: <i className="fas fa-home"></i>,
        text: '홈 '
    },
    {
        icon: <i className="fas fa-user"></i>,
        text: ' 프로필'
    },
    {
        icon: <i className="fas fa-map-marker-alt"></i>,
        text: ' 주소'
    },
    {
        icon: <i className="fas fa-user"></i>,
        text: ' 계정 정보'
    },
    {
        icon: <i className="fas fa-list"></i>,
        text: ' 내 매물'
    },
    {
        icon: <i className="fas fa-heart"></i>,
        text: ' 즐겨찾기 매물'
    },
    {
        icon: <i className="fas fa-map-marked-alt"></i>,
        text: ' 매물 등록'
    },
    {
        icon: <i className="fas fa-money-check"></i>,
        text: ' 결제'
    },
    {
        icon: <i className="fas fa-lock"></i>,
        text: ' 비밀번호 변경'
    },
]


export const accountAddress = [
    {
        title: '청구 주소',
        name: '김민아',
        accountAddressInfos: [
            {
                title: '주소:',
                text: '서울특별시 강남구 테헤란로 123'
            },
            {
                title: '전화:',
                text: ' 02-1234-5678'
            },
            {
                title: '이메일:',
                text: ' example@cityscape.co.kr'
            },
        ]
    },
    {
        title: '배송 주소',
        name: '김민아',
        accountAddressInfos: [
            {
                title: '주소:',
                text: '서울특별시 강남구 테헤란로 123'
            },
            {
                title: '전화:',
                text: ' 02-1234-5678'
            },
            {
                title: '이메일:',
                text: ' example@cityscape.co.kr'
            },
        ]
    },
]

import PropertyTableThumb1 from '../../../public/assets/images/thumbs/property-1.png';
import PropertyTableThumb2 from '../../../public/assets/images/thumbs/property-2.png';
import PropertyTableThumb3 from '../../../public/assets/images/thumbs/property-3.png';
import PropertyTableThumb4 from '../../../public/assets/images/thumbs/property-4.png';

export const propertyTables = [
    {
        thumb: PropertyTableThumb1,
        title: '강남 3룸 아파트',
        location: ' 서울특별시 강남구 테헤란로 123 ',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        price: '₩85만',
        date: '2024/02/17',
        editIcon: <i className="fas fa-edit"></i>,
        deleteIcon: <i className="fas fa-trash-alt"></i>
    },
    {
        thumb: PropertyTableThumb2,
        title: '마포 오피스텔',
        location: ' 서울특별시 마포구 홍대입구로 45 ',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        price: '₩85만',
        date: '2024/02/17',
        editIcon: <i className="fas fa-edit"></i>,
        deleteIcon: <i className="fas fa-trash-alt"></i>
    },
    {
        thumb: PropertyTableThumb3,
        title: '내 집 마련 여정',
        location: ' 서울특별시 송파구 올림픽로 300 ',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        price: '₩85만',
        date: '2024/02/17',
        editIcon: <i className="fas fa-edit"></i>,
        deleteIcon: <i className="fas fa-trash-alt"></i>
    },
    {
        thumb: PropertyTableThumb4,
        title: '꿈을 현실로',
        location: ' 서울특별시 용산구 이태원로 200 ',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        price: '₩85만',
        date: '2024/02/17',
        editIcon: <i className="fas fa-edit"></i>,
        deleteIcon: <i className="fas fa-trash-alt"></i>
    },
]
// ========================= Account Page Data End =========================


// ========================= Project Page Data End =========================
import projectItemThumb1 from '../../../public/assets/images/thumbs/project-img1.png';
import projectItemThumb2 from '../../../public/assets/images/thumbs/project-img2.png';
import projectItemThumb3 from '../../../public/assets/images/thumbs/project-img3.png';
import projectItemThumb4 from '../../../public/assets/images/thumbs/project-img4.png';
export const projectItems = [
    {
        id: 1,
        thumb: projectItemThumb1,
        title: '꿈을 현실로, 나만의 주거 공간',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
    {
        id: 2,
        thumb: projectItemThumb2,
        title: '내 집 마련의 첫 걸음, 여기서 시작하세요',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
    {
        id: 3,
        thumb: projectItemThumb3,
        title: '꿈꾸던 생활을 위한 공간의 문을 여세요',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
    {
        id: 4,
        thumb: projectItemThumb4,
        title: '나의 이야기가 시작되는 곳, 우리 집',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
    {
        id: 5,
        thumb: projectItemThumb1,
        title: '신뢰를 쌓아가는 부동산, 하나씩 하나씩',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
    {
        id: 6,
        thumb: projectItemThumb2,
        title: '벽돌 하나씩, 꿈의 집이 완성됩니다',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
    {
        id: 7,
        thumb: projectItemThumb3,
        title: '경험으로 안내하는 집 찾기의 모든 것',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
    {
        id: 8,
        thumb: projectItemThumb4,
        title: '부동산 신뢰의 전통을 이어갑니다',
        desc: 'Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorper viverra laoreet Aliquam eros justo, posuere lobor mattis fmentum ullam. Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorr viverra laoreet Aliquam eros justo, posuere loborti viverra laoreet matti ullamcorper posuere viverra .Aliquam eros justo, posuebortis non, viverraAliquam eros justo, posuere loborti viverra laoreet matti ulamcorper posuere viverra .Aliquam eros justo, posuere lobortis viverra laoreet augue mattis fmentum ullamcorpe',
    },
]

export const challengeLists = [
    {
        text: '인테리어의 잠재력을 최대로 발휘하세요'
    },
    {
        text: '전문적인 부동산 서비스로 최고의 결과를'
    },
    {
        text: '인테리어의 잠재력을 최대로 발휘하세요'
    },
    {
        text: '한국 주요 대학교 MBA 과정 이수'
    },
    {
        text: '한국 공학 및 과학 연구소 공학 학사'
    },
    {
        text: '한국 주요 대학교 MBA 과정 이수'
    },
]

export const projectSidebarLists = [
    {
        text: '고객',
        title: '김민아'
    },
    {
        text: '1억 5천만 원',
        title: '부동산 컨설팅'
    },
    {
        text: '카테고리',
        title: '기획, 부동산'
    }
]
// ========================= Project Page Data End =========================



// ========================= Project Page Data End =========================
export const contactTopInfos = [
    {
        icon: <i className="fas fa-paper-plane"></i>,
        title: '이메일',
        textOne: 'info@cityscape.co.kr',
        textTwo: 'support@cityscape.co.kr',
        link: 'mailto:'
    },
    {
        icon: <i className="fas fa-map-marker-alt"></i>,
        title: '위치',
        text: '서울특별시 강남구 테헤란로 123, 06234',
    },
    {
        icon: <i className="fas fa-phone"></i>,
        title: '연락처 ',
        textOne: '02-1234-5678',
        textTwo: '02-8765-4321 ',
        link: 'tel:'
    },
]
// ========================= Project Page Data End =========================


// ========================= Project Page Data End =========================
// export const propertyTables = [
//     {

//     },
// ]
// ========================= Project Page Data End =========================


// ========================= Project Page Data End =========================
// export const propertyTables = [
//     {

//     },
// ]
// ========================= Project Page Data End =========================

