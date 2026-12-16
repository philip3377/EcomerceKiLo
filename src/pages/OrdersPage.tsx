import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { formatCurrency } from '../utils/security';
import { api } from '../utils/api';
import { useCallback, useEffect, useState } from 'react';
import type { Order } from '../types';

export default function OrdersPage() {
  const { dispatch } = useAppContext();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [trackingId, setTrackingId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setFetchFailed(false);
    const res = await api.getOrders();
    setLoading(false);
    if (res.success && res.data) {
      setOrders(res.data);
    } else if (res.error) {
      setFetchFailed(true);
      dispatch({ type: 'SET_ERROR', payload: res.error });
    }
  }, [dispatch]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleTrackOrder(orderId: string) {
    setTrackingId(orderId);
    const res = await api.getOrder(orderId);
    setTrackingId(null);
    if (res.success && res.data) {
      dispatch({
        type: 'SET_ERROR',
        payload: {
          statusCode: 200,
          message: `Order ${res.data.id} status: ${res.data.status.toUpperCase()}`,
          details: `Total: ${formatCurrency(res.data.total)} | Items: ${res.data.items.length}`,
          timestamp: new Date().toISOString(),
          path: `/api/orders/${orderId}`,
        },
      });
    } else if (res.error) {
      dispatch({ type: 'SET_ERROR', payload: res.error });
    }
  }

  if (loading) {
    return (
      <div className="page orders-page">
        <h1 className="page-heading">Your Orders</h1>
        <div className="orders-list" aria-hidden="true">
          {Array.from({ length: 2 }, (_, index) => (
            <div className="skeleton-card" key={index}>
              <div className="skeleton-body">
                <div className="skeleton-line" />
                <div className="skeleton-line skeleton-line--short" />
              </div>
            </div>
          ))}
        </div>
        <p className="visually-hidden" role="status">
          Loading orders…
        </p>
      </div>
    );
  }

  if (fetchFailed) {
    return (
      <div className="page orders-page">
        <h1 className="page-heading">Your Orders</h1>
        <div className="state-panel state-panel--error" role="alert">
          <p className="state-panel-title">We couldn&apos;t load your orders</p>
          <p>Please try again.</p>
          <button className="btn btn-primary" onClick={loadOrders}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="page orders-page">
        <div className="state-panel state-panel--empty">
          <h1>No Orders Yet</h1>
          <p>Once you place an order, it will appear here.</p>
          <Link to="/" className="btn btn-primary">Go Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page orders-page">
      <h1 className="page-heading">Your Orders</h1>
      <div className="orders-list">
        {orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <span className="order-id">Order: {order.id}</span>
              <span className={`order-status status-${order.status}`}>{order.status.toUpperCase()}</span>
              <span className="order-date">{new Date(order.createdAt).toLocaleString()}</span>
            </div>
            <div className="order-items">
              {order.items.map((item) => (
                <div key={item.product.id} className="order-item">
                  <span>{item.product.name} × {item.quantity}</span>
                  <span className="money">{formatCurrency(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="order-footer">
              <strong>Total: {formatCurrency(order.total)}</strong>
              <button
                className="btn btn-secondary"
                onClick={() => handleTrackOrder(order.id)}
                disabled={trackingId === order.id}
              >
                {trackingId === order.id ? 'Checking…' : 'Track Order'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
