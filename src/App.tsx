import { Routes, Route, Link } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import ErrorNotification from './components/ErrorNotification';
import HomePage from './pages/HomePage';
import CartPage from './pages/CartPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrdersPage from './pages/OrdersPage';
import { useAppContext } from './context/AppContext';
import './App.css';

function NotFound() {
  return (
    <div className="page not-found state-panel state-panel--empty">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or may have moved.</p>
      <Link to="/" className="btn btn-primary">Go Shopping</Link>
    </div>
  );
}

function App() {
  const { state } = useAppContext();

  useEffect(() => {
    document.body.classList.toggle('dark-theme', state.theme === 'dark');
    document.body.classList.toggle('light-theme', state.theme === 'light');
  }, [state.theme]);

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <ErrorNotification />
      <Navbar />
      <main className="main-content" id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <p>&copy; 2026 ShopEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
