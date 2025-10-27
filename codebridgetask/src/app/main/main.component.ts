import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { TruncatePipe } from '../truncate.pipe';
import { ApikeyService } from '../apikey.service';

interface Article {
  id: string;
  title: string;
  summary: string;
  image_url?: string;
  featured: boolean;
}

type ScoredArticle = Article & {
  titleMatches: number;
  descriptionMatches: number;
};

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule, FormsModule, TruncatePipe],
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent implements OnInit {
  articles: Article[] = [];
  filteredArticles: ScoredArticle[] = [];
  searchText: string = '';
  loading = false;

  constructor(
    private router: Router,
    private sanitizer: DomSanitizer,
    private sf: ApikeyService
  ) {}

  ngOnInit() {
    this.loading = true;
    this.sf.getArticles(6)
      .pipe(finalize(() => {
        this.loading = false;
        if (!this.filteredArticles || this.filteredArticles.length === 0) {
          this.filteredArticles = this.articles.map(a => ({ ...a, titleMatches: 0, descriptionMatches: 0 }));
        }
      }))
      .subscribe(
        (items: any[]) => {
          this.articles = items.map(i => ({
            id: i.id,
            title: i.title || '',
            summary: i.summary || '', // Added summary property
            image_url: i.imageUrl || i.image || '', // Changed to image_url to match Article interface
            featured: i.featured || false, // Added featured property
            date: i.publishedAt ? new Date(i.publishedAt).toLocaleDateString() : (i.date || '')
          }));
          this.filteredArticles = this.articles.map(a => ({ ...a, titleMatches: 0, descriptionMatches: 0 }));
        },
        (err: any) => {
          // keep console logging typed error
          console.error('Failed to load articles', err);
          // initialize empty filteredArticles so template iteration is safe
          this.filteredArticles = this.articles.map(a => ({ ...a, titleMatches: 0, descriptionMatches: 0 }));
        }
      );
  }

  filterArticles() {
    const raw = (this.searchText || '').trim();
    if (!raw) {
      this.filteredArticles = this.articles.map(a => ({ ...a, titleMatches: 0, descriptionMatches: 0 }));
      return;
    }

    const keywords = raw.toLowerCase().split(/\s+/).filter((k: string) => k.length > 0);

    this.filteredArticles = this.articles
      .map(article => ({
        ...article,
        titleMatches: this.countMatches(article.title, keywords),
        descriptionMatches: this.countMatches(article.summary, keywords)
      }))
      .filter(article => article.titleMatches > 0 || article.descriptionMatches > 0)
      .sort((a, b) => {
        if (a.titleMatches !== b.titleMatches) {
          return b.titleMatches - a.titleMatches;
        }
        return b.descriptionMatches - a.descriptionMatches;
      });
  }

  countMatches(text: string | undefined | null, keywords: string[]): number {
    if (!text) return 0;
    const lower = text.toLowerCase();
    return keywords.reduce((count: number, keyword: string) => count + (lower.includes(keyword) ? 1 : 0), 0);
  }

  private escapeHtml(input: string | undefined | null): string {
    if (!input) return '';
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  highlightMatches(text: string | undefined | null): SafeHtml {
    const rawSearch = (this.searchText || '').trim();
    if (!text) return this.sanitizer.bypassSecurityTrustHtml('');
    let escaped = this.escapeHtml(text);
    if (!rawSearch) {
      return this.sanitizer.bypassSecurityTrustHtml(escaped);
    }

    const keywords = rawSearch.toLowerCase().split(/\s+/).filter((k: string) => k.length > 0);
    keywords.forEach(k => {
      const escK = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escK})`, 'gi');
      escaped = escaped.replace(regex, '<span class="highlight">$1</span>');
    });

    return this.sanitizer.bypassSecurityTrustHtml(escaped);
  }

  navigateToArticle(article: Article) {
    // navigate by id (ensure your routes are configured)
    this.router.navigate(['/article', article.id]);
  }
}