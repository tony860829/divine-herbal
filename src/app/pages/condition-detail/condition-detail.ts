import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { Product as ProductService } from '../../services/product';
import { Product as IProduct } from '../../interfaces/product';
import { Translation } from '../../services/translation';
import { buildRemedyIndex, findRemedy, parseCondition } from '../../utils/condition-content';

interface RecommendedRemedy {
  name: string;
  remedy?: IProduct;
  picture: string;
}

@Component({
  selector: 'app-condition-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './condition-detail.html',
  styleUrls: ['../remedy-detail/remedy-detail.scss', './condition-detail.scss'],
})
export class ConditionDetail {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private meta = inject(Meta);
  private title = inject(Title);
  private translation = inject(Translation);

  condition = signal<IProduct | null>(null);
  remedies = signal<IProduct[]>([]);
  isLoading = signal(true);
  selectedPictureIndex = signal(0);

  content = computed(() => parseCondition(this.condition()?.description));

  recommended = computed<RecommendedRemedy[]>(() => {
    const index = buildRemedyIndex(this.remedies());
    return this.content().remedies.map((name) => {
      const remedy = findRemedy(index, name);
      const picture = remedy?.pictures?.[0]?.name;
      return {
        name: remedy?.name ?? name,
        remedy,
        picture: picture ? this.productService.resolvePictureUrl(picture) : '',
      };
    });
  });

  pictureUrl = computed(() => {
    const name = this.condition()?.pictures?.[this.selectedPictureIndex()]?.name;
    return name ? this.productService.resolvePictureUrl(name) : '';
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (Number.isNaN(id) || id <= 0) {
        this.isLoading.set(false);
        return;
      }
      this.load(id);
    });
  }

  load(id: number): void {
    this.isLoading.set(true);
    forkJoin({
      condition: this.productService.getProduct(id),
      // The page still works (without remedy links) if the remedies list fails.
      remedies: this.productService.getRemedies().pipe(catchError(() => of([] as IProduct[]))),
    })
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.translation.refresh();
        }),
      )
      .subscribe({
        next: ({ condition, remedies }) => {
          this.remedies.set(remedies);
          this.condition.set(condition);
          this.selectedPictureIndex.set(0);
          this.updateSeo(condition);
        },
        error: () => this.condition.set(null),
      });
  }

  selectPicture(index: number): void {
    this.selectedPictureIndex.set(index);
  }

  thumbUrl(index: number): string {
    const name = this.condition()?.pictures?.[index]?.name;
    return name ? this.productService.resolvePictureUrl(name) : '';
  }

  private updateSeo(condition: IProduct): void {
    const summary = (
      parseCondition(condition.description).description ||
      condition.description ||
      ''
    ).slice(0, 155);
    this.title.setTitle(`${condition.name} | Divine Herbal Remedies`);
    this.meta.updateTag({ name: 'description', content: summary });
    this.meta.updateTag({
      property: 'og:title',
      content: `${condition.name} | Divine Herbal Remedies`,
    });
    this.meta.updateTag({ property: 'og:description', content: summary });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    if (condition.pictures?.[0]?.name) {
      this.meta.updateTag({
        property: 'og:image',
        content: this.productService.resolvePictureUrl(condition.pictures[0].name),
      });
    }
  }
}
