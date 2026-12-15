import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero" role="banner">
      <div class="hero-bg">
        <img src="images/hero-banner.webp" alt="Natural herbal tea with mountain view and faith" />
        <div class="hero-overlay"></div>
      </div>
      <div class="container hero-content">
        <div class="hero-text">
          <h1>
            <span class="line1">Nature Heals</span>
            <span class="line2">
              Faith Restores
              <svg class="line2-leaves" viewBox="0 0 64 40" aria-hidden="true">
                <defs>
                  <linearGradient id="heroLeaf" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stop-color="#2f6b1f" />
                    <stop offset="1" stop-color="#8cc152" />
                  </linearGradient>
                </defs>
                <path d="M4 36 C 18 30, 30 22, 44 8" fill="none" stroke="#a8862f" stroke-width="1.6" stroke-linecap="round" />
                <path d="M44 8 C 46 1, 56 0, 61 2 C 58 9, 51 13, 44 8 Z" fill="url(#heroLeaf)" />
                <path d="M30 20 C 28 12, 34 6, 40 5 C 41 12, 36 18, 30 20 Z" fill="url(#heroLeaf)" />
                <path d="M30 20 C 37 17, 45 19, 49 24 C 43 28, 35 26, 30 20 Z" fill="url(#heroLeaf)" />
              </svg>
            </span>
          </h1>
          <p class="hero-subtitle"><span>Natural Herbal Solutions for Everyday Wellness</span></p>
          <p class="hero-desc">
            Explore time-tested herbal remedies and soothing teas, crafted by Nature and inspired by Faith
            to help you restore balance, boost your immunity, and live a healthier, more vibrant life.
          </p>
          <a routerLink="/remedies" class="btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17,8C8,10,5.9,16.17,3.82,21.34L5.71,22l1-2.3A4.49,4.49,0,0,0,8,20C19,20,22,3,22,3,21,5,14,5.25,9,6.25S2,11.5,2,13.5a6.22,6.22,0,0,0,1.75,3.75C7,13,11,9,17,8Z"/>
            </svg>
            Explore Our Herbal Remedies
            <svg class="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  `,
  styleUrls: ['./hero.scss']
})
export class Hero {}