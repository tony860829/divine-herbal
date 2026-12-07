import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [],
  template: `
 <footer class="footer">
  <div class="footer-content">
    <div class="footer-logo-badge">
      <img src="images/logo.webp" alt="Divine Herbal Remedies" />
    </div>

    <div class="footer-panel">
      <div class="footer-grid">
        <div class="footer-brand">
          <h3>Divine Herbal Remedies</h3>
          <p class="footer-desc">
            Nature has much to teach us. Connect with the natural, live better every day. 
            Start today discovering simple natural remedies for your daily well being.
          </p>
        </div>

        <div class="footer-verse">
          <img
            src="images/footer-data.webp"
            alt="The Lord is my refuge and my fortress, my God, in whom I trust. Psalm 91:2"
          />
        </div>
      </div>

      <div class="footer-bottom">
        <p>©2026.Divine Herbal Remedies. All rights reserved.</p>
      </div>
    </div>
  </div>
</footer>
  `,
  styleUrls: ['./footer.scss']
})
export class Footer {}