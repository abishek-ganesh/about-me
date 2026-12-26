import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Switch, Route, Redirect } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { DarkModeProvider } from './contexts/DarkModeContext';
import LoadingSpinner from './components/common/LoadingSpinner';
import quotes from './data/kanye';
import './static/css/main.scss'; // All of our styles

// Easter egg for anyone who opens devtools. Module scope so it fires once per load.
console.log(
  `%c"${quotes.console.text}"%c\n${quotes.console.song}%c\n${quotes.console.url}`,
  'font-style: italic; font-size: 13px;',
  'font-size: 11px; opacity: 0.7;',
  'font-size: 11px;'
);

// Every route - we lazy load so that each page can be chunked
// NOTE that some of these chunks are very small. We should optimize
// which pages are lazy loaded in the future.
const About = lazy(() => import('./pages/About'));
const Index = lazy(() => import('./pages/Index'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Postscript = lazy(() => import('./pages/Postscript'));
const Resume = lazy(() => import('./pages/Resume'));
const Teaching = lazy(() => import('./pages/Teaching'));
const Vegan = lazy(() => import('./pages/Vegan'));

const App = () => (
  <HelmetProvider>
    <DarkModeProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingSpinner fullPage size="large" text="Loading page..." />}>
          <Switch>
            <Route exact path="/" component={Index} />
            <Route path="/about" component={About} />
            <Route path="/teaching" component={Teaching} />
            <Route path="/vegan" component={Vegan} />
            <Route path="/postscript" component={Postscript} />
            <Route path="/resume" component={Resume} />
            {/* /stats and /contact merged into /postscript. Kept as redirects so old
                links, the resume PDF, and email signatures still land. */}
            <Redirect from="/stats" to="/postscript" />
            <Redirect from="/contact" to="/postscript" />
            <Redirect from="/notes" to="/postscript" />
            <Redirect from="/voiceover" to="/" />
            <Route component={NotFound} status={404} />
          </Switch>
        </Suspense>
      </BrowserRouter>
    </DarkModeProvider>
  </HelmetProvider>
);

export default App;
