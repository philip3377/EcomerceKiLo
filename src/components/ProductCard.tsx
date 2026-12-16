import { useEffect, useRef, useState } from 'react';
import type { Product } from '../types';
import { formatCurrency } from '../utils/security';

interface Props {
  product: Product;
  cartQuantity: number;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, cartQuantity, onAddToCart }: Props) {
  const previousQuantity = useRef(cartQuantity);
  const [justAdded, setJustAdded] = useState(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    };
  }, []);

  useEffect(() => {
    if (cartQuantity > previousQuantity.current) {
      setJustAdded(true);
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => setJustAdded(false), 1500);
    }
    previousQuantity.current = cartQuantity;
  }, [cartQuantity]);

  const soldOut = product.stock === 0;
  const atStockCap = !soldOut && cartQuantity >= product.stock;
  const rounded = Math.round(product.rating);
  const stars = '★'.repeat(rounded) + '☆'.repeat(5 - rounded);

  return (
    <div className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-category">{product.category}</p>
        <p className="product-description">{product.description}</p>
        <div className="product-meta">
          <span className="product-price money">{formatCurrency(product.price)}</span>
          <span className="product-rating">
            <span aria-hidden="true">{stars}</span>
            <span className="product-rating-value">{product.rating}</span>
            <span className="visually-hidden">out of 5</span>
          </span>
        </div>
        <span className={`product-stock ${product.stock < 10 ? 'low' : ''}`}>
          {soldOut ? 'Out of stock' : `${product.stock} in stock`}
        </span>
        <button
          className="btn btn-primary product-add-btn"
          onClick={() => onAddToCart(product)}
          disabled={soldOut || atStockCap}
        >
          {soldOut ? 'Sold Out' : atStockCap ? 'Max in cart' : justAdded ? 'Added ✓' : 'Add to Cart'}
        </button>
        <span className="visually-hidden" role="status">
          {justAdded ? `${product.name} added to cart` : ''}
        </span>
      </div>
    </div>
  );
}
