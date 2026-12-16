import { NavLink } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'navbar-link navbar-link-active' : 'navbar-link';
}

export default function Navbar() {
  const { state, dispatch } = useAppContext();
  const itemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const isDarkMode = state.theme === 'dark';
  const cartStatus =
    itemCount === 0
      ? 'Cart is empty'
      : `${itemCount} ${itemCount === 1 ? 'item' : 'items'} in cart`;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <NavLink to="/" end className={navLinkClass}>
            ShopEase
          </NavLink>
        </div>
        <div className="navbar-links">
          <NavLink to="/" end className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/cart" className={navLinkClass}>
            Cart
            {itemCount > 0 && (
              <span className="cart-badge" aria-hidden="true">
                {itemCount}
              </span>
            )}
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            Orders
          </NavLink>
        </div>
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
          aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
          aria-pressed={isDarkMode}
        >
          <span className="theme-toggle-icon" aria-hidden="true">
            <svg
              className={`theme-icon theme-icon-sun${isDarkMode ? ' is-visible' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
            <svg
              className={`theme-icon theme-icon-moon${isDarkMode ? '' : ' is-visible'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
              <path d="m16.5 4 .5 1.5 1.5.5-1.5.5-.5 1.5L16 6.5l-1.5-.5 1.5-.5.5-1.5Z" />
            </svg>
          </span>
          <span className="theme-toggle-text">
            {isDarkMode ? 'Light mode' : 'Dark mode'}
          </span>
        </button>
        <p className="visually-hidden" role="status">
          {cartStatus}
        </p>
      </div>
    </nav>
  );
}
