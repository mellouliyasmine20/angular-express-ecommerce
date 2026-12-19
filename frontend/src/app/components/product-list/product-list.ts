
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { Product } from '../../models/product';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-list.html'
})
export class ProductList implements OnInit {

  private productService = inject(ProductService);
  private router = inject(Router);

  // Signals
  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal('');

  // Nombre de produits
  count = computed(() => this.products().length);

  // Valeur totale des produits
  total = computed(() =>
    this.products().reduce((sum, product) => sum + product.price, 0)
  );

  ngOnInit(): void {
    this.loadProducts();
  }

  // Charger les produits
  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');

    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(
          'Cannot reach the API. Is the backend running on port 3000?'
        );
        this.loading.set(false);
      }
    });
  }

  // Naviguer vers la page de modification
  editProduct(id: number): void {
    this.router.navigate(['/products/edit', id]);
  }

  // Supprimer un produit
  deleteProduct(id: number): void {

    if (confirm('Are you sure you want to delete this product?')) {

      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.loadProducts();
        },
        error: () => {
          this.error.set('Unable to delete this product.');
        }
      });

    }
  }
}
