import React from 'react';
import { aboutContent } from '../../data/homepage';

/**
 * AboutSection - Short bio, ending with a thank-you to the reader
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
        <p className="about-paragraph">{aboutContent.thanks}</p>
      </div>
    </div>
  );
};

export default AboutSection;
