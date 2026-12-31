import React, { useLayoutEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { prefersReducedMotion } from '../../hooks/useReveal';

const PLAYED_KEY = 'heroRevealPlayed';

// Plays once per browser session; storage can throw in private modes, so fail quiet
const shouldPlay = () => {
  if (prefersReducedMotion()) return false;
  try {
    if (sessionStorage.getItem(PLAYED_KEY)) return false;
    sessionStorage.setItem(PLAYED_KEY, '1');
  } catch (e) {
    // No storage: play it, nothing to remember it with
  }
  return true;
};

// One span per character; CSS types them in by index. Inline spans add no line
// break opportunities, so words still wrap whole. Typing pauses after the character at
// holdAt: it keeps the caret, and everything after it starts one pause later.
const toChars = (text, holdAt) => [...text].map((ch, i) => (
  <span
    // eslint-disable-next-line react/no-array-index-key
    key={i}
    className={`hero-char${i === holdAt ? ' hero-char--hold' : ''}`}
    style={{ '--i': i, '--pauses': holdAt >= 0 && i > holdAt ? 1 : 0 }}
  >
    {ch}
  </span>
));

// Index of the last character of phrase in text, or -1 if it isn't there
const endOf = (text, phrase) => {
  const start = phrase ? text.indexOf(phrase) : -1;
  return start < 0 ? -1 : start + phrase.length - 1;
};

/**
 * HeroIntro - the homepage headline, typed out character by character on the first
 * visit of a session, then the line beneath it, which pauses once after the pauseAfter
 * phrase. Characters always render as spans so
 * the markup is identical whether or not it animates. Screen readers get the plain
 * text, not the spans.
 */
const HeroIntro = ({ headline, pauseAfter, children }) => {
  const [play, setPlay] = useState(false);
  const line = typeof children === 'string' ? children : null;

  // Before paint, so the text never flashes in fully and then re-types
  useLayoutEffect(() => {
    setPlay(shouldPlay());
  }, []);

  // Siblings, not a wrapper: the hero is a centered flex column and a wrapper would
  // change how each line centers. Both carry the headline length for the delay math.
  const timing = { '--hero-chars': headline.length };
  const playClass = play ? ' hero-intro--play' : '';

  return (
    <>
      <h1 className={`hero-tagline${playClass}`} style={timing} aria-label={headline}>
        <span aria-hidden="true">{toChars(headline, headline.length - 1)}</span>
      </h1>
      <p className={`hero-description${playClass}`} style={timing}>
        {line ? (
          <>
            <span className="hero-sr-text">{line}</span>
            <span aria-hidden="true">{toChars(line, endOf(line, pauseAfter))}</span>
          </>
        ) : children}
      </p>
    </>
  );
};

HeroIntro.propTypes = {
  headline: PropTypes.string.isRequired,
  pauseAfter: PropTypes.string,
  children: PropTypes.node.isRequired,
};

HeroIntro.defaultProps = {
  pauseAfter: '',
};

export default HeroIntro;
