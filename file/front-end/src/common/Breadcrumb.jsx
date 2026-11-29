import React from 'react';
import { Link } from 'react-router-dom';
import BreadcrumbImage from '../../public/assets/images/thumbs/breadcrumb-img.png';

const Breadcrumb = (props) => {
    return (
        <>
            {/* =============================== Breadcrumb Start ===========================    */}
            <section className="breadcrumb">
                <img src={BreadcrumbImage} alt="Breadcrumb Image" className="breadcrumb__img"/>
                <h2 className="breadcrumb__title"> {props.pageTitle}</h2>
            </section>
            {/* =============================== Breadcrumb End ===========================    */}
        </>
    );
};

export default Breadcrumb;