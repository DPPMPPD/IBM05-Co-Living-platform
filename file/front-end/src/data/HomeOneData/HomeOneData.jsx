import React from 'react'; 

// Banner One
import BannerImg from '../../../public/assets/images/thumbs/banner-img.png'; 
export const bannerContent = {
    subtitle: '함께 사는 공간',
    title: '오늘, 당신의 ',
    gradientTitle: '꿈의 공간을',
    thumb: BannerImg
}

// Filter Tabs
export const filterTabs = [
    {
        id: 1,
        text: '임대'
    },
    {
        id: 2,
        text: '매수'
    },
    {
        id: 3,
        text: '매도'
    },
]
  

// About One Content
export const aboutStatistics = {
    icon: <i className="fas fa-users text-gradient"></i>,
    number: '4000+',
    text: '만족한 고객'
}
import aboutContentThumb from '../../../public/assets/images/thumbs/about-img.png'; 
import aboutContentIcon from '../../../public/assets/images/icons/about-icon.svg'; 
export const aboutContent = {
    thumb: aboutContentThumb,
    icon: aboutContentIcon,
    title: '꿈에 그리던 공간이 기다립니다',
    desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 완벽한 공간을 찾는 여정을 저희와 함께 시작하세요.'
}


// Property Data 
import propertyThumb1 from '../../../public/assets/images/thumbs/property-1.png'; 
import propertyThumb2 from '../../../public/assets/images/thumbs/property-2.png'; 
import propertyThumb3 from '../../../public/assets/images/thumbs/property-3.png'; 
import propertyThumb4 from '../../../public/assets/images/thumbs/property-4.png'; 
import propertyThumb5 from '../../../public/assets/images/thumbs/property-5.png'; 
import propertyThumb6 from '../../../public/assets/images/thumbs/property-6.png'; 
import propertyThumb7 from '../../../public/assets/images/thumbs/property-7.png'; 
import propertyThumb8 from '../../../public/assets/images/thumbs/property-8.png'; 
import propertyThumb9 from '../../../public/assets/images/thumbs/property-9.png'; 
import propertyThumb10 from '../../../public/assets/images/thumbs/property-10.png'; 
import propertyThumb11 from '../../../public/assets/images/thumbs/property-11.png'; 
import propertyThumb12 from '../../../public/assets/images/thumbs/property-12.png'; 
export const properties = [
    {
        id: 1,
        thumb: propertyThumb1,
        price: '₩300,000',
        day: '/1일',
        title: '꿈을 현실로, 나만의 주거 공간 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 강남구 테헤란로 123',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 2개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 1개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Newest',
        dataStatuses: 'Sell',
        dataTypes: 'Houses',
        dataLocations: "Bangladesh",
    },
    {
        id: 2,
        thumb: propertyThumb2,
        price: '₩450,000',
        day: '/1일',
        title: '내 집 마련의 첫 걸음, 여기서 시작하세요 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 마포구 홍대입구로 45',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 4개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 2개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Best Seller',
        dataStatuses: 'Buy',
        dataTypes: 'Apartments',
        dataLocations: "Japan",
    },
    {
        id: 3,
        thumb: propertyThumb3,
        price: '₩500,000',
        day: '/1일',
        title: '꿈꾸던 생활을 위한 공간의 문을 여세요 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 송파구 올림픽로 300',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 4개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Best Match',
        dataStatuses: 'Rent',
        dataTypes: 'Office',
        dataLocations: "Korea",
    },
    {
        id: 4,
        thumb: propertyThumb4,
        price: '₩600,000',
        day: '/1일',
        title: '나의 이야기가 시작되는 곳, 우리 집 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 용산구 이태원로 200',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 5개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 4개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Low Price',
        dataStatuses: 'Sell',
        dataTypes: 'Villa',
        dataLocations: "Singapore",
    },
    {
        id: 5,
        thumb: propertyThumb5,
        price: '₩650,000',
        day: '/1일',
        title: '신뢰를 쌓아가는 부동산, 하나씩 하나씩',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 서초구 강남대로 150',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 6개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 4개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'High Price',
        dataStatuses: 'Buy',
        dataTypes: 'Houses',
        dataLocations: "Germany",
    },
    {
        id: 6,
        thumb: propertyThumb6,
        price: '₩700,000',
        day: '/1일',
        title: '벽돌 하나씩, 꿈의 집이 완성됩니다 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 성동구 왕십리로 410',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 7개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Medium Price',
        dataStatuses: 'Rent',
        dataTypes: 'Apartments',
        dataLocations: "Thailand",
    },
    {
        id: 7,
        thumb: propertyThumb7,
        price: '₩350,000',
        day: '/1일',
        title: '경험으로 안내하는 집 찾기의 모든 것',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 관악구 남부순환로 1825',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 7개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Best Seller',
        dataStatuses: 'Sell',
        dataTypes: 'Office',
        dataLocations: "Bangladesh",
    },
    {
        id: 8,
        thumb: propertyThumb8,
        price: '₩530,000',
        day: '/1일',
        title: '부동산 신뢰의 전통을 이어갑니다 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 동작구 장승배기로 161',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 7개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Best Match',
        dataStatuses: 'Buy',
        dataTypes: 'Villa',
        dataLocations: "Japan",
    },
    {
        id: 9,
        thumb: propertyThumb9,
        price: '₩560,000',
        day: '/1일',
        title: '고객의 가치를 반영한 맞춤형 공간',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 노원구 동일로 1322',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 7개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Low Price',
        dataStatuses: 'Rent',
        dataTypes: 'Houses',
        dataLocations: "Korea",
    },
    {
        id: 10,
        thumb: propertyThumb10,
        price: '₩680,000',
        day: '/1일',
        title: '집 찾기를 즐거운 모험으로 만들다 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 중랑구 신내로 175',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 7개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'High Price',
        dataStatuses: 'Sell',
        dataTypes: 'Apartments',
        dataLocations: "Singapore",
    },
    {
        id: 11,
        thumb: propertyThumb11,
        price: '₩580,000',
        day: '/1일',
        title: '미래를 향한 새로운 문을 열어드립니다 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 도봉구 도봉로 552',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 7개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Newest',
        dataStatuses: 'Buy',
        dataTypes: 'Office',
        dataLocations: "Germany",
    },
    {
        id: 12,
        thumb: propertyThumb12,
        price: '₩563,000',
        day: '/1일',
        title: '집으로 가는 여정, 여기서 시작하세요 ',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 쾌적하고 편리한 주거 환경을 제공하며, 고객 만족을 최우선으로 생각합니다.',
        locationIcon: <i className="fas fa-map-marker-alt"></i>,
        location: '서울특별시 강북구 미아로 87',
        amenities: [
            {
                icon: <i className="fas fa-bed"></i>,
                text: '침실 7개',
            },
            {
                icon: <i className="fas fa-bath"></i>,
                text: ' 욕실 3개 ',
            }
        ],
        btnText: '예약하기',
        dataSort: 'Best Seller',
        dataStatuses: 'Rent',
        dataTypes: 'Villa',
        dataLocations: "Thailand",
    },
]


// Property Type Data
import propertyTypeIcon1 from '../../../public/assets/images/icons/property-type-icon1.svg';
import propertyTypeIcon2 from '../../../public/assets/images/icons/property-type-icon2.svg';
import propertyTypeIcon3 from '../../../public/assets/images/icons/property-type-icon3.svg';
export const propertyTypes = [
    {
        icon: propertyTypeIcon1,
        title: '원활한 솔루션으로 성공을 이끌다 ',
        desc: '고객 만족은 비즈니스의 핵심입니다. 고객 충성도와 긍정적인 입소문을 통해 함께 성장합니다.'
    },
    {
        icon: propertyTypeIcon2,
        title: '능동적인 부동산 서비스 ',
        desc: '고객 만족은 비즈니스의 핵심입니다. 고객 충성도와 긍정적인 입소문을 통해 함께 성장합니다.'
    },
    {
        icon: propertyTypeIcon3,
        title: '최고의 주택 찾기 서비스',
        desc: '고객 만족은 비즈니스의 핵심입니다. 고객 충성도와 긍정적인 입소문을 통해 함께 성장합니다.'
    },
]


// CountUp Data
export const counts = [
    {
        number: '200',
        text: '만족한 고객'
    },
    {
        number: '20',
        text: '수상 경력'
    },
    {
        number: '10k',
        text: '완료 프로젝트'
    },
    {
        number: '900',
        text: '고객 리뷰'
    },
]


// portfolio  Data
import portfolioThumb1 from '../../../public/assets/images/thumbs/portfolio1.png';
import portfolioThumb2 from '../../../public/assets/images/thumbs/portfolio2.png';
import portfolioThumb3 from '../../../public/assets/images/thumbs/portfolio3.png';
import portfolioThumb4 from '../../../public/assets/images/thumbs/portfolio4.png';
export const portfolios = [
    {
        thumb: portfolioThumb1,
        title: '부동산 아웃소싱 비즈니스',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다.',
        btnIcon: <i className="fas fa-arrow-right"></i>
    },
    {
        thumb: portfolioThumb2,
        title: '부동산 아웃소싱 비즈니스',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다.',
        btnIcon: <i className="fas fa-arrow-right"></i>
    },
    {
        thumb: portfolioThumb3,
        title: '부동산 아웃소싱 비즈니스',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다.',
        btnIcon: <i className="fas fa-arrow-right"></i>
    },
    {
        thumb: portfolioThumb4,
        title: '부동산 아웃소싱 비즈니스',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다.',
        btnIcon: <i className="fas fa-arrow-right"></i>
    },
]


// Testimonial Data
import quoteIcon from '../../../public/assets/images/icons/quote.svg';
export const testimonials = [
    {
        name: '김민준',
        designation: '콘텐츠 크리에이터',
        desc: '서비스가 기대 이상이었습니다. 세심한 배려와 높은 품질이 인상적이었고, 이제 제 일상에 없어서는 안 될 존재가 되었습니다.',
        quote: quoteIcon
    },
    {
        name: '이서연',
        designation: '프론트엔드 개발자',
        desc: '훌륭한 서비스였습니다. 친절한 상담과 빠른 처리 덕분에 원하는 공간을 쉽게 찾을 수 있었습니다. 강력히 추천합니다.',
        quote: quoteIcon
    },
]

// Blog Data
import blogThumb1 from '../../../public/assets/images/thumbs/blog1.png';
import blogThumb2 from '../../../public/assets/images/thumbs/blog2.png';
import blogThumb3 from '../../../public/assets/images/thumbs/blog3.png';
import blogThumb4 from '../../../public/assets/images/thumbs/property-4.png';
import blogThumb5 from '../../../public/assets/images/thumbs/property-5.png';
import blogThumb6 from '../../../public/assets/images/thumbs/property-6.png';

export const blogs = [
    {
        id: 1,
        thumb: blogThumb1,
        admin: '관리자',
        meta: [
            {
                icon: <i className="fas fa-user"></i>,
                text: ' 관리자 작성'
            },
            {
                icon: <i className="fas fa-comments"></i>,
                text: '댓글 (30)'
            },
        ],
        title: '부동산에서 무한한 가능성을 발견하고 최고의 삶을 누리세요',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 부동산 전문가들은 거래를 원활히 진행하고 고객을 돕는 핵심 역할을 합니다.',
        linkText: '더 읽기',
    },
    {
        id: 2,
        thumb: blogThumb2,
        date: '3월 28일',
        admin: '관리자',
        meta: [
            {
                icon: <i className="fas fa-user"></i>,
                text: ' 관리자 작성'
            },
            {
                icon: <i className="fas fa-comments"></i>,
                text: '댓글 (50)'
            },
        ],
        title: '부동산 꿈을 현실로 만드세요, 부동산을 품에 안으세요',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 부동산 전문가들은 거래를 원활히 진행하고 고객을 돕는 핵심 역할을 합니다.',
        linkText: '더 읽기',
    },
    {
        id: 3,
        thumb: blogThumb3,
        admin: '관리자',
        meta: [
            {
                icon: <i className="fas fa-user"></i>,
                text: ' 관리자 작성'
            },
            {
                icon: <i className="fas fa-comments"></i>,
                text: '댓글 (10)'
            },
        ],
        title: '내 집 마련의 여정이 여기서 시작됩니다: 고객 만족',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 부동산 전문가들은 거래를 원활히 진행하고 고객을 돕는 핵심 역할을 합니다.',
        linkText: '더 읽기',
    },
    {
        id: 4,
        thumb: blogThumb4,
        admin: '관리자',
        meta: [
            {
                icon: <i className="fas fa-user"></i>,
                text: ' 관리자 작성'
            },
            {
                icon: <i className="fas fa-comments"></i>,
                text: '댓글 (10)'
            },
        ],
        title: '최고의 부동산 서비스를 경험하세요',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 부동산 전문가들은 거래를 원활히 진행하고 고객을 돕는 핵심 역할을 합니다.',
        linkText: '더 읽기',
    },
    {
        id: 5,
        thumb: blogThumb5,
        admin: '관리자',
        meta: [
            {
                icon: <i className="fas fa-user"></i>,
                text: ' 관리자 작성'
            },
            {
                icon: <i className="fas fa-comments"></i>,
                text: '댓글 (10)'
            },
        ],
        title: '고객을 위한 완벽한 매물 찾기: 엘리트 부동산 서비스',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 부동산 전문가들은 거래를 원활히 진행하고 고객을 돕는 핵심 역할을 합니다.',
        linkText: '더 읽기',
    },
    {
        id: 6,
        thumb: blogThumb6,
        admin: '관리자',
        meta: [
            {
                icon: <i className="fas fa-user"></i>,
                text: ' 관리자 작성'
            },
            {
                icon: <i className="fas fa-comments"></i>,
                text: '댓글 (10)'
            },
        ],
        title: '부동산 투자를 쉽게: 새로운 집으로 가는 문',
        desc: '부동산은 주거, 상업, 산업 부동산의 매매, 임대, 관리를 아우르는 방대한 산업입니다. 부동산 전문가들은 거래를 원활히 진행하고 고객을 돕는 핵심 역할을 합니다.',
        linkText: '더 읽기',
    },
]

