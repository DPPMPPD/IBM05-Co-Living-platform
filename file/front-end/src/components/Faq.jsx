import React from 'react';
import SectionHeading from '../common/SectionHeading';
import FaqAccordion from '../common/FaqAccordion';

const Faq = () => {
    return (
        <>
            <section className="faq padding-y-120 mt-minus-120">
                <div className="container container-two">
                    <div className="row">
                        <div className="col-lg-6 pe-xl-5">

                            <SectionHeading
                                headingClass="section-heading style-left"
                                subtitle="자주 묻는 질문"
                                subtitleClass=""
                                title="고객을 위한 완벽한 매물을 찾아드립니다"
                                renderDesc={false}
                                desc="부동산은 매매, 임대를 아우르는 수익성 높은 산업입니다. 전문적인 서비스를 통해 최적의 공간을 제공합니다."
                                renderButton={false}
                                renderBesideDesc={false}
                                buttonClass="btn-main"
                                buttonText="더 보기"
                            />
                            
                            <FaqAccordion accordionClass="" itemClass=""/>
                            
                        </div>
                        <div className="col-lg-6  d-lg-block d-none">
                            <div className="faq-thumb">
                                <img src="assets/images/thumbs/faq-img.png" alt="Image"/>
                            </div>
                        </div>
                    </div>
                </div>
            </section>   
        </>
    );
};

export default Faq;