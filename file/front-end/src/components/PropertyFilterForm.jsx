import React, { useContext } from 'react';
import { PropertyFilterContext } from '../contextApi/PropertyFilterContext';
import { useSearchParams } from 'react-router-dom';

const PropertyFilterForm = () => {
 
    const [searchParams] = useSearchParams();
    const region = searchParams.get('region') ?? '';
    return (
        <>
            <form action="#">
                <div>
                    <p className="building_region">&gt; {region || '전체 지역'}</p>
                </div>
            </form>   
        </>
    );
};

export default PropertyFilterForm;