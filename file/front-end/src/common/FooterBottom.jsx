import React from 'react';
import BottomFooterLinks from './footer/BottomFooterLinks';

const FooterBottom = (props) => {
    return (
        <>
             <div className={`bottom-footer ${props.footerClass}`}>
                <div className="container container-two">
                    <div className="bottom-footer__inner flx-between gap-3">
                        <p className="bottom-footer__text"> &copy; CityScape {new Date().getFullYear()} | 모든 권리 보유.</p>
                        <BottomFooterLinks/>
                    </div>
                </div>
            </div>   
        </>
    );
};

export default FooterBottom;