import { useState, type ChangeEvent, type FormEvent } from 'react';
import { sanitizeInput, validateEmail, validateZipCode, validateName, validateCreditCard, formatCurrency } from '../utils/security';
import type { CartItem, CustomerInfo } from '../types';
import { StatusCode, createApiError } from '../types/api';
import { useAppContext } from '../context/AppContext';

interface Props {
  onSubmit: (info: CustomerInfo) => void;
  total: number;
  items: CartItem[];
  submitting?: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  address?: string;
  city?: string;
  zipCode?: string;
  cardNumber?: string;
}

export default function CheckoutForm({ onSubmit, total, items, submitting }: Props) {
  const { dispatch } = useAppContext();
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    cardNumber: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const errorMessages = Object.values(errors).filter((message): message is string => Boolean(message));

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!validateName(form.name)) errs.name = 'Name must be 2-100 characters, letters only';
    if (!validateEmail(form.email)) errs.email = 'Invalid email address';
    if (form.address.trim().length < 5) errs.address = 'Address must be at least 5 characters';
    if (form.city.trim().length < 2) errs.city = 'City must be at least 2 characters';
    if (!validateZipCode(form.zipCode)) errs.zipCode = 'Invalid ZIP code (e.g., 12345)';
    if (!validateCreditCard(form.cardNumber)) errs.cardNumber = 'Invalid card number (13-19 digits)';
    return errs;
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    const sanitized = name === 'cardNumber' ? value.replace(/\D/g, '') : sanitizeInput(value);
    setForm((prev) => ({ ...prev, [name]: sanitized }));
    if (submitted) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      dispatch({
        type: 'SET_ERROR',
        payload: createApiError(
          StatusCode.UNPROCESSABLE_ENTITY,
          'Form validation failed. Please correct the highlighted fields.',
          Object.values(errs).join('; '),
          '/checkout'
        ),
      });
      return;
    }

    onSubmit({
      name: sanitizeInput(form.name),
      email: sanitizeInput(form.email),
      address: sanitizeInput(form.address),
      city: sanitizeInput(form.city),
      zipCode: sanitizeInput(form.zipCode),
      cardLast4: form.cardNumber.slice(-4),
    });
  }

  return (
    <form className="checkout-form" onSubmit={handleSubmit} noValidate>
      <h1>Checkout</h1>
      {errorMessages.length > 0 && (
        <div className="form-summary">
          <p className="form-summary-title">Please correct the highlighted fields:</p>
          <ul>
            {errorMessages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      {items.length > 0 && (
        <div className="checkout-review">
          <h2>Order Summary</h2>
          {items.map((item) => (
            <div key={item.product.id} className="order-item">
              <span>{item.product.name} × {item.quantity}</span>
              <span className="money">{formatCurrency(item.product.price * item.quantity)}</span>
            </div>
          ))}
        </div>
      )}
      <h2 className="checkout-section-title">Shipping Details</h2>
      <div className="form-group">
        <label htmlFor="name">Full Name</label>
        <input
          id="name"
          name="name"
          className="field-control"
          value={form.name}
          onChange={handleChange}
          maxLength={100}
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name && <span className="error" id="name-error">{errors.name}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          className="field-control"
          value={form.email}
          onChange={handleChange}
          maxLength={254}
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && <span className="error" id="email-error">{errors.email}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="address">Address</label>
        <input
          id="address"
          name="address"
          className="field-control"
          value={form.address}
          onChange={handleChange}
          maxLength={200}
          autoComplete="street-address"
          aria-invalid={errors.address ? true : undefined}
          aria-describedby={errors.address ? 'address-error' : undefined}
        />
        {errors.address && <span className="error" id="address-error">{errors.address}</span>}
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="city">City</label>
          <input
            id="city"
            name="city"
            className="field-control"
            value={form.city}
            onChange={handleChange}
            maxLength={100}
            autoComplete="address-level2"
            aria-invalid={errors.city ? true : undefined}
            aria-describedby={errors.city ? 'city-error' : undefined}
          />
          {errors.city && <span className="error" id="city-error">{errors.city}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="zipCode">ZIP Code</label>
          <input
            id="zipCode"
            name="zipCode"
            className="field-control"
            value={form.zipCode}
            onChange={handleChange}
            maxLength={10}
            autoComplete="postal-code"
            aria-invalid={errors.zipCode ? true : undefined}
            aria-describedby={errors.zipCode ? 'zipCode-error' : undefined}
          />
          {errors.zipCode && <span className="error" id="zipCode-error">{errors.zipCode}</span>}
        </div>
      </div>
      <h2 className="checkout-section-title">Payment Details</h2>
      <div className="form-group">
        <label htmlFor="cardNumber">Card Number</label>
        <input
          id="cardNumber"
          name="cardNumber"
          className="field-control"
          value={form.cardNumber}
          onChange={handleChange}
          maxLength={19}
          autoComplete="cc-number"
          inputMode="numeric"
          aria-invalid={errors.cardNumber ? true : undefined}
          aria-describedby={errors.cardNumber ? 'cardNumber-error' : undefined}
        />
        {errors.cardNumber && <span className="error" id="cardNumber-error">{errors.cardNumber}</span>}
      </div>
      <div className="checkout-total">
        <strong>Total: {formatCurrency(total)}</strong>
      </div>
      <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
        {submitting ? 'Processing...' : 'Place Order'}
      </button>
    </form>
  );
}
