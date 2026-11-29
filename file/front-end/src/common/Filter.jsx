import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { PropertyFilterContext } from '../contextApi/PropertyFilterContext';
import { REGIONS } from '../constants/region';

const Filter = (props) => {
    const { dataLocation, handleDataLocationChange } = useContext(PropertyFilterContext);
    const navigate = useNavigate();

    // 검색: 지역을 골랐을 때만 매물 페이지로 이동
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!dataLocation || dataLocation === 'All') {
            alert('지역을 선택해 주세요.');
            return;
        }
        navigate(`/housing/buildings?region=${encodeURIComponent(dataLocation)}`);
    };

    return (
        <div className="filter filter--fit">
            <form onSubmit={handleSubmit}>
                <div className="row gy-sm-4 gy-3">
                    <div className={props.colClass}>
                        <div className="select-has-icon icon-black">
                            <select className="select common-input" value={dataLocation} onChange={handleDataLocationChange}>
                                <option value="">지역</option>
                                {REGIONS.map(region => (
                                    <option key={region} value={region}>{region}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className={props.colClass}>
                        <button type="submit" className="btn-main">
                            검색
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Filter;