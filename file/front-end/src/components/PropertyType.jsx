import React from 'react';
import SectionHeading from '../common/SectionHeading';
import { propertyTypes } from '../data/HomeOneData/HomeOneData';
import PropertyTypeItem from './items/PropertyTypeItem';

const PropertyType = () => {
    return (
        <>
            {/* ======================= Property Section Start ================================== */}
            <section className="property-type padding-y-120">
                <div className="container container-two">

                    <SectionHeading
                        headingClass=""
                        subtitle="매물 유형"
                        subtitleClass="bg-gray-100"
                        title="고객을 위한 완벽한 매물을 찾아드립니다"
                        renderDesc={false}
                        desc=""
                        renderButton={false}
                        buttonClass="btn-main"
                        buttonText="더 보기"
                    />

                    <div className="row gy-4">
                        
                        {
                            propertyTypes.map((propertyType, propertyTypeIndex) => {
                                return (
                                    <div className="col-lg-4 col-sm-6 col-xs-6" key={propertyTypeIndex}>
                                        <PropertyTypeItem propertyType={propertyType}/>
                                    </div>
                                )
                            })
                        }
                        
                    </div>
                </div>
            </section>
            {/* ======================= Property Section End ================================== */}   
        </>
    );
};

export default PropertyType;