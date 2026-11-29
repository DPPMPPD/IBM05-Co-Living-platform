import React from 'react';
import { Link } from 'react-router-dom';
import SocialList from './SocialList';
import FooterLogoDesc from './footer/FooterLogoDesc';
import FooterServiceItem from './footer/FooterServiceItem';
import FooterUsefulItem from './footer/FooterUsefulItem';
import { footerGallery } from '../data/CommonData/CommonData';
import FooterBottom from './FooterBottom';

const Footer = () => {
    return (
        <>
            <footer className="footer">
                <div className='footer-inner'>
                    <p className="teamName">6th Sense</p>
                    <p className="project1team">ibm_05 프로젝트 1팀</p>
                    <p className="rights">&copy; 6th Sense. ltc. All rights reserved.</p>
                </div>
            </footer>
        </>
    );
};

export default Footer;