import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { ExplodedStack } from './components/ExplodedStack';
import { Pipeline } from './components/Pipeline';
import { QuantizationLab } from './components/QuantizationLab';
import { Builder } from './components/Builder';
import { Benchmarks } from './components/Benchmarks';
import { SdkWorkbench } from './components/SdkWorkbench';
import { HardwareMatrix } from './components/HardwareMatrix';
import { Adventures } from './components/Adventures';
import { CliSimulator } from './components/CliSimulator';
import { Footer } from './components/Footer';

export const App: React.FC = () => (
  <ThemeProvider>
    <ToastProvider>
      <Navbar />
      <main id="main">
        <Hero />
        <Features />
        <ExplodedStack />
        <Pipeline />
        <QuantizationLab />
        <Builder />
        <Benchmarks />
        <SdkWorkbench />
        <HardwareMatrix />
        <Adventures />
        <CliSimulator />
      </main>
      <Footer />
    </ToastProvider>
  </ThemeProvider>
);

export default App;
