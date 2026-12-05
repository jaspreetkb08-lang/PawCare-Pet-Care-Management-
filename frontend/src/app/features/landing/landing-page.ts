import { Component } from '@angular/core';
import { HeroSection } from './components/hero-section/hero-section';
import { ServicesSection } from './components/services-section/services-section';
import { HowItWorksSection } from './components/how-it-works-section/how-it-works-section';
import { VeterinariansSection } from './components/veterinarians-section/veterinarians-section';

@Component({
  selector: 'app-landing-page',
  imports: [HeroSection, ServicesSection, HowItWorksSection, VeterinariansSection],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.scss',
})
export class LandingPage {}
