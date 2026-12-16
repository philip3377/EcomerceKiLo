import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { formatCurrency } from '../utils/security';

export default function OrderConfirmationPage() {
  const { state } = useAppContext();
  const latestOrder = state.orders[state.orders.length - 1];

  if (!latestOrder) {
    return (
      <div className="page confirmation-page">
        <div className="state-panel state-panel--empty">
          <h1>No Order Found</h1>
          <p>Once you place an order, your confirmation will appear here.</p>
          <Link to="/" className="btn btn-primary">Go Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-icon" aria-hidden="true">✓</div>
        <h1>Order placed!</h1>
        <p className="order-id">Order ID: <strong>{latestOrder.id}</strong></p>
        <div className="order-details">
          <h2>Order Summary</h2>
          {latestOrder.items.map((item) => (
            <div key={item.product.id} className="order-item">
              <span>{item.product.name} × {item.quantity}</span>
              <span className="money">{formatCurrency(item.product.price * item.quantity)}</span>
            </div>
          ))}
          <div className="order-total">
            <strong>Total: {formatCurrency(latestOrder.total)}</strong>
          </div>
        </div>
        <div className="shipping-info">
          <h2>Shipping To</h2>
          <p>{latestOrder.customer.name}</p>
          <p>{latestOrder.customer.address}, {latestOrder.customer.city} {latestOrder.customer.zipCode}</p>
          <p>Card ending in ****{latestOrder.customer.cardLast4}</p>
        </div>
        <div className="confirmation-actions">
          <Link to="/orders" className="btn btn-secondary">View Your Orders</Link>
          <Link to="/" className="btn btn-primary">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
