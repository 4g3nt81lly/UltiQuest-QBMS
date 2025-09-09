import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import QuestionPage from './QuestionPage';

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <QuestionPage />
  </StrictMode>
);
