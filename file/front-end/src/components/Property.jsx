import React from 'react';
import SectionHeading from '../common/SectionHeading';
import PropertyItem from './items/PropertyItem';
import { properties } from '../data/HomeOneData/HomeOneData';
import Button from '../common/Button';

const Property = () => {
    return (
        <>
            {/* ============================ property Start ==================== */}
            <section className="property padding-y-120">
                <div className="container container-two">

                    <SectionHeading
                        headingClass="style-left style-dark flx-between align-items-end gap-3"
                        subtitle="최신 매물"
                        subtitleClass=""
                        title="고객을 위한 프레스티지 부동산 관리 서비스"
                        renderDesc={false}
                        desc=""
                        renderButton={true}
                        buttonLink="/property"
                        buttonClass="btn-main"
                        buttonText="더 보기"
                    />

                    <div className="row gy-4 property-item-wrapper">
                        {
                            properties.slice(0, 6).map((property, index) => {
                                return (
                                    <div className="col-lg-4 col-sm-6" key={index}>
                                        <PropertyItem 
                                            itemClass=""
                                            btnClass=""
                                            property={property}
                                            badgeText="판매"
                                            badgeClass="property-item__badge"
                                            iconsClass=""
                                            btnRenderBottom={false}
                                            btnRenderRight={true}
                                        />
                                    </div> 
                                )
                            })
                        }
                    </div>

                    <div className="text-center property__btn">
                        <Button
                            btnLink="/property"
                            btnClass="btn-main"
                            btnText="전체 매물 보기 "
                            spanClass="icon-right"
                            iconClass="fas fa-arrow-right"
                        />
                    </div>
                </div>
            </section>
            {/* ============================ property End ==================== */}   
        </>
    );
};

export default Property;