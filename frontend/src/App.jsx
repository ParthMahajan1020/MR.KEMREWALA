import { lazy, Suspense, useRef, useState } from "react";
import { ExperienceProvider } from "./context/ExperienceContext";
import { useExperience } from "./context/experienceStore";
import CameraStage from "./three/CameraStage";
import ScrollChoreography from "./three/ScrollChoreography";
import CameraOverlays from "./components/ui/CameraOverlays";
import CustomCursor from "./components/ui/CustomCursor";
import Navbar from "./components/navbar/Navbar";
import Home from "./components/home/Home.jsx";
import About from "./components/about/About.jsx";
import Services from "./components/services/Services.jsx";
import Reviews from "./components/reviews/Reviews.jsx";
import Contact from "./components/contact/Contact.jsx";
import Footer from "./components/footer/Footer.jsx";
import "./App.css";

const Portfolio = lazy(() => import("./components/portfolio/Portfolio.jsx"));
const Packages = lazy(() => import("./components/packages/Packages.jsx"));
const BusinessPortal = lazy(() => import("./components/platform/BusinessPortal.jsx"));

function CinematicWebsite() {
  const { introFinished } = useExperience();
  const portfolioRef = useRef(null);
  const [selectedService, setSelectedService] = useState("");
  const [selectedPackage, setSelectedPackage] = useState(null);

  return (
    <>
      <CustomCursor />
      <CameraStage />
      <ScrollChoreography />
      <CameraOverlays />

      <div
        className={`website ${
          introFinished ? "website-visible" : "website-hidden"
        }`}
      >
        <Navbar />
        <main>
          <Home />
          <About />
          <Suspense fallback={null}>
            <Portfolio ref={portfolioRef} />
          </Suspense>
          <Services onSelectService={setSelectedService} />
          <Suspense fallback={null}>
            <Packages onSelectPackage={setSelectedPackage} />
          </Suspense>
          <Reviews />
          <Suspense fallback={null}>
            <BusinessPortal
              selectedService={selectedService}
              selectedPackage={selectedPackage}
            />
          </Suspense>
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}

const App = () => {
  return (
    <ExperienceProvider>
      <CinematicWebsite />
    </ExperienceProvider>
  );
};

export default App;
