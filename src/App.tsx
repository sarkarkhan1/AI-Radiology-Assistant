import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { TechnologyPage } from './pages/TechnologyPage';
import { ImagingAreasPage } from './pages/ImagingAreasPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ResearchValidationPage } from './pages/ResearchValidationPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { SignInPage } from './pages/SignInPage';
import { ImageQualityPage } from './pages/ImageQualityPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/technology" element={<TechnologyPage />} />
          <Route path="/imaging-areas" element={<ImagingAreasPage />} />
          <Route path="/image-quality" element={<ImageQualityPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/research-validation" element={<ResearchValidationPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
