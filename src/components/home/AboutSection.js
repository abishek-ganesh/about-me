import React from 'react';
import { aboutContent } from '../../data/homepage';

/**
 * AboutSection - Short bio and key highlights
 */
const AboutSection = () => {
  return (
    <div className="section-content">
      <h2 className="section-heading">About</h2>

      <div className="about-bio">
        {aboutContent.bio.map((paragraph, index) => (
          <p key={index} className="about-paragraph">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
};

export default AboutSection;
