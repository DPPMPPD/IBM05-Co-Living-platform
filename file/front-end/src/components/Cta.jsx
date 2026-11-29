import React from 'react';
import CtaThumb from '../../public/assets/images/thumbs/cta-img.png';
import NewsletterForm from '../common/NewsletterForm';

const Cta = (props) => {
    return (
        <section className={`cta padding-b-120 ${props.ctaClass}`}>
            <div className="container container-two">
                <div className="cta-box flx-between gap-2">
                    <div className="cta-content">
                        <h2 className="cta-content__title">저희 <span className="text-gradient">뉴스레터</span>를 구독하세요 </h2>
                        <p className="cta-content__desc">독자가 페이지 레이아웃에 집중하게 되는 잘 알려진 사실입니다. 지금 구독하고 최신 부동산 소식을 받아보세요.</p>

                        <NewsletterForm formClass="max-w-unset" inputClass="bg-danger" iconClass="text-gradient"/>
                        
                    </div>
                    <div className="cta-content__thumb d-xl-block d-none">
                        <img src={CtaThumb} alt="Cta Image"/>
                    </div>
                </div>
            </div>
        </section>   
    );
};

export default Cta;