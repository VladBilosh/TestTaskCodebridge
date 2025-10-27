import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApikeyService} from '../../apikey.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-informpage',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './informpage.component.html',
  styleUrls: ['./informpage.component.css']
})
export class InformpageComponent implements OnInit {
  article: any = null;
  constructor(
    private route: ActivatedRoute,
    private sf: ApikeyService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.sf.getArticle(id).subscribe(a => {
      this.article = a;
    }, err => {
      console.error('Failed to load article', err);
    });
  }

  // reuse highlight helper if desired (or keep simple text)
  highlightHtml(text: string): SafeHtml {
    if (!text) return '';
    return this.sanitizer.bypassSecurityTrustHtml(this.escapeHtml(text));
  }

  private escapeHtml(input: string): string {
    if (!input) return '';
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}