import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IArticle, CreateArticleDto, UpdateArticleDto, IArticleStats, ApiResponse, IFiltersData } from '@mag-admin-fullstack-app/shared-models';

@Injectable({ providedIn: 'root' })
export class ArticleService {
  private apiUrl = 'http://localhost:3000/api/article';
  private http = inject(HttpClient);

  getArticleList(): Observable<ApiResponse<IArticle[]>> {
    return this.http.get<ApiResponse<IArticle[]>>(this.apiUrl);
  }

  getArticle(id: string): Observable<ApiResponse<IArticle>> {
    return this.http.get<ApiResponse<IArticle>>(`${this.apiUrl}/${id}`);
  }

  createArticle(article: CreateArticleDto): Observable<ApiResponse<IArticle>> {
    return this.http.post<ApiResponse<IArticle>>(this.apiUrl, article);
  }

  updateArticle(id: string, article: UpdateArticleDto): Observable<ApiResponse<IArticle>> {
    return this.http.patch<ApiResponse<IArticle>>(`${this.apiUrl}/${id}`, article);
  }

  deleteArticle(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  searchArticle(query: string): Observable<ApiResponse<IArticle[]>> {
    return this.http.get<ApiResponse<IArticle[]>>(`${this.apiUrl}/search?q=${query}`);
  }

  filterArticles(filterType: string, filterValue: string): Observable<ApiResponse<IArticle[]>> {
    return this.http.get<ApiResponse<IArticle[]>>(`${this.apiUrl}/filter?type=${filterType}&value=${filterValue}`);
  }

  getFiltersData(): Observable<ApiResponse<IFiltersData>> {
    return this.http.get<ApiResponse<IFiltersData>>(`${this.apiUrl}/filters-data`);
  }

  getStats(): Observable<ApiResponse<IArticleStats>> {
    return this.http.get<ApiResponse<IArticleStats>>(`${this.apiUrl}/stats`);
  }
} 