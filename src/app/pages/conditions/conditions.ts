import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { Product as ProductService } from '../../services/product';
import { Product as IProduct } from '../../interfaces/product';
import { Translation } from '../../services/translation';
import { parseCondition } from '../../utils/condition-content';

@Component({
  selector: 'app-conditions',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './conditions.html',
  styleUrl: '../remedies/remedies.scss',
})
export class Conditions {
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private meta = inject(Meta);
  private title = inject(Title);
  private translation = inject(Translation);

  conditions = signal<IProduct[]>([]);
  isLoading = signal(true);
  search = signal('');

  filteredConditions = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.conditions().filter(
      (condition) =>
        !term ||
        condition.name.toLowerCase().includes(term) ||
        (condition.description ?? '').toLowerCase().includes(term),
    );
  });

  ngOnInit(): void {
    this.title.setTitle('Health Conditions | Divine Herbal Remedies');
    this.meta.updateTag({
      name: 'description',
      content:
        'Common health conditions and the natural herbal remedies that can help, with simple preparation steps for each one.',
    });
    this.meta.updateTag({
      property: 'og:title',
      content: 'Health Conditions | Divine Herbal Remedies',
    });
    this.meta.updateTag({
      property: 'og:description',
      content:
        'Common health conditions and the natural herbal remedies that can help, with simple preparation steps for each one.',
    });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({
      property: 'og:url',
      content: 'https://divineherbalremedies.com/conditions',
    });
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.route.queryParamMap.subscribe((params) => {
      const search = params.get('search');
      if (search !== null) {
        this.search.set(search);
      }
    });

    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.productService
      .getConditions()
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.translation.refresh();
        }),
      )
      .subscribe((conditions) =>
        this.conditions.set([...conditions].sort((a, b) => a.name.localeCompare(b.name))),
      );
  }

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  pictureUrl(condition: IProduct): string {
    const name = condition.pictures?.[0]?.name;
    return name ? this.productService.resolvePictureUrl(name) : '';
  }

  introOf(condition: IProduct): string {
    const content = parseCondition(condition.description);
    if (content.description) {
      return content.description;
    }
    return content.remedies.length ? `Recommended: ${content.remedies.join(', ')}` : '';
  }
}
