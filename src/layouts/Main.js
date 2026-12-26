import React, { useRef } from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

// Use GA4 Analytics instead of the old Universal Analytics
import Analytics from '../components/Template/AnalyticsGA4';
import Navigation from '../components/Template/Navigation';
import SideBar from '../components/Template/SideBar';
import MobileNav from '../components/Template/MobileNav';
import SectionMenu from '../components/Template/SectionMenu';
import ScrollToTop from '../components/Template/ScrollToTop';
import StructuredData from '../components/Template/StructuredData';
import DarkModeToggle from '../components/Template/DarkModeToggle';
import CursorGlow from '../components/common/CursorGlow';
import { useRevealGroup } from '../hooks/useReveal';
import { siteUrl, shareImage } from '../data/site';

const Main = (props) => {
  const mainRef = useRef(null);
  useRevealGroup(mainRef);
  const pageTitle = props.title ? `${props.title} | Abishek Ganesh` : 'Abishek Ganesh - VP of Technology & AI';
  const { pathname } = useLocation();
  // Path only: a shared link's ?utm_source=... or #section is still the same page
  const currentUrl = `${siteUrl}${pathname.replace(/\/+$/, '') || '/'}`;
  
  return (
    <>
      <Analytics />
      <ScrollToTop />
      <StructuredData type={props.structuredDataType} customData={props.structuredData} />
      <Helmet defer={false}>
        <title>{pageTitle}</title>
        
        {/* Primary Meta Tags */}
        <meta name="title" content={pageTitle} />
        <meta name="description" content={props.description} />
        <meta name="keywords" content="Abishek Ganesh, AI, Machine Learning, Deep Learning, LLM, RAG, AI Agents, AI Education, Appa Health" />
        <meta name="author" content="Abishek Ganesh" />
        <link rel="canonical" href={currentUrl} />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={props.description} />
        <meta property="og:image" content={shareImage.url} />
        <meta property="og:image:width" content={String(shareImage.width)} />
        <meta property="og:image:height" content={String(shareImage.height)} />
        <meta property="og:image:alt" content={shareImage.alt} />
        <meta property="og:site_name" content="Abishek Ganesh" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={currentUrl} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={props.description} />
        <meta name="twitter:image" content={shareImage.url} />
        <meta name="twitter:creator" content="@abishekganesh" />
        
        {/* Additional SEO */}
        <meta name="robots" content="index, follow" />
        <meta name="googlebot" content="index, follow" />
        <meta name="language" content="English" />
        <meta name="revisit-after" content="7 days" />
        
        {/* Mobile */}
        <meta name="format-detection" content="telephone=no" />
      </Helmet>
      <div id="wrapper">
        <CursorGlow />
        <Navigation />
        <div id="main" ref={mainRef}>
          {props.children}
        </div>
        {props.fullPage ? null : <SideBar sections={props.sidebarSections} />}
        <MobileNav />
      </div>
      <DarkModeToggle floating />
      {!props.fullPage && props.sidebarSections.length > 0 && (
        <SectionMenu sections={props.sidebarSections} />
      )}
    </>
  );
};

Main.propTypes = {
  children: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.node),
    PropTypes.node,
  ]),
  fullPage: PropTypes.bool,
  title: PropTypes.string,
  description: PropTypes.string,
  structuredDataType: PropTypes.string,
  structuredData: PropTypes.object,
  sidebarSections: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })),
};

Main.defaultProps = {
  children: null,
  fullPage: false,
  title: null,
  description: "VP of Technology & AI at Appa Health and lead AI instructor. Years of AI in production, and a conviction that technology should help people.",
  structuredDataType: 'default',
  structuredData: null,
  sidebarSections: [],
};

export default Main;
