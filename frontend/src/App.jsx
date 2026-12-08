import { useEffect, useMemo, useState } from "react";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const apiUrl = (path) => `${apiBaseUrl}${path}`;

const foodIcons = {
  margherita: "🍕",
  "crispy-chicken": "🍔",
  "garden-salad": "🥗",
  fries: "🍟",
};

const money = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

function App() {
  const [menu, setMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuLoadError, setMenuLoadError] = useState("");
  const [quantities, setQuantities] = useState({});
  const [customer, setCustomer] = useState({ customerName: "", mobileNumber: "", address: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [requestError, setRequestError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadMenu() {
      try {
        const response = await fetch(apiUrl("/api/menu"), { signal: controller.signal });
        if (!response.ok) throw new Error("The menu is currently unavailable.");
        const items = await response.json();
        setMenu(items);
        setQuantities({ margherita: 1, fries: 1 });
      } catch (error) {
        if (error.name !== "AbortError") {
          setMenuLoadError(error.message || "Unable to load the menu.");
        }
      } finally {
        if (!controller.signal.aborted) setMenuLoading(false);
      }
    }
    loadMenu();
    return () => controller.abort();
  }, []);

  const selectedItems = useMemo(
    () => menu.filter((item) => quantities[item.id] > 0),
    [quantities],
  );
  const total = selectedItems.reduce(
    (sum, item) => sum + item.price * quantities[item.id],
    0,
  );

  function changeQuantity(id, amount) {
    setQuantities((current) => ({
      ...current,
      [id]: Math.max(0, (current[id] || 0) + amount),
    }));
  }

  function updateCustomer(event) {
    const { name, value } = event.target;
    setCustomer((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function placeOrder(event) {
    event.preventDefault();
    setFieldErrors({});
    setRequestError("");

    if (selectedItems.length === 0) {
      setRequestError("Add at least one item before placing your order.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(apiUrl("/api/orders"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...customer,
          items: selectedItems.map((item) => ({
            itemId: item.id,
            quantity: quantities[item.id],
          })),
        }),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        if (result?.errors) setFieldErrors(result.errors);
        const details = result?.errors
          ? Object.entries(result.errors).map(([field, message]) => `${field}: ${message}`).join(" ")
          : "";
        setRequestError(details || result?.message || "We couldn't place your order. Please try again.");
        return;
      }

      setConfirmation(result);
    } catch {
      setRequestError("Unable to reach the order service. Check that the backend is running and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <main className="page-shell confirmation-shell">
        <div className="confirmation-card">
          <div className="success-icon" aria-hidden="true">✓</div>
          <p className="eyebrow">ORDER RECEIVED</p>
          <h1>Thanks, {confirmation.customerName}!</h1>
          <p className="confirmation-copy">Your order is confirmed and the kitchen is getting started.</p>
          <div className="confirmation-details">
            <div><span>Order number</span><strong>#{confirmation.id}</strong></div>
            <div><span>Order total</span><strong>{money(confirmation.totalAmount)}</strong></div>
            <div><span>Delivering to</span><strong>{confirmation.address}</strong></div>
          </div>
          <button className="primary-button" onClick={() => window.location.reload()}>Back to checkout</button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Fresh Fork home"><span>✳</span> fresh fork</a>
        <span className="secure-label"><span aria-hidden="true">●</span> Secure checkout</span>
      </header>

      <section className="intro">
        <p className="eyebrow">GOOD FOOD, ON ITS WAY</p>
        <h1>Checkout</h1>
        <p>One last step between you and something delicious.</p>
      </section>

      <div className="checkout-layout">
        <section className="checkout-main">
          <section className="panel order-panel" aria-labelledby="order-heading">
            <div className="section-heading">
              <div><span className="step-number">01</span><h2 id="order-heading">Your order</h2></div>
              <span className="item-count">{selectedItems.reduce((sum, item) => sum + quantities[item.id], 0)} items</span>
            </div>
            <div className="menu-list">
              {menuLoading && <p className="menu-message">Loading today's menu...</p>}
              {menuLoadError && <p className="request-error" role="alert">{menuLoadError}</p>}
              {menu.map((item) => {
                const quantity = quantities[item.id] || 0;
                return (
                  <article className={`menu-item ${quantity === 0 ? "not-selected" : ""}`} key={item.id}>
                    <div className="food-icon" aria-hidden="true">{foodIcons[item.id] || "🍽️"}</div>
                    <div className="food-info">
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      <span className="food-price">{money(item.price)}</span>
                    </div>
                    <div className="quantity-control" aria-label={`${item.name} quantity`}>
                      <button type="button" onClick={() => changeQuantity(item.id, -1)} disabled={quantity === 0} aria-label={`Remove one ${item.name}`}>−</button>
                      <span aria-live="polite">{quantity}</span>
                      <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <form id="checkout-form" className="panel customer-panel" onSubmit={placeOrder}>
            <div className="section-heading">
              <div><span className="step-number">02</span><h2>Delivery details</h2></div>
            </div>
            <div className="form-grid">
              <label className="field full-width">
                <span>Your name</span>
                <input name="customerName" value={customer.customerName} onChange={updateCustomer} autoComplete="name" required maxLength={100} placeholder="e.g. Jamie Lee" aria-invalid={Boolean(fieldErrors.customerName)} />
                {fieldErrors.customerName && <small className="field-error">{fieldErrors.customerName}</small>}
              </label>
              <label className="field full-width">
                <span>Mobile number</span>
                <input name="mobileNumber" value={customer.mobileNumber} onChange={updateCustomer} autoComplete="tel" type="tel" required maxLength={20} title="Enter a phone number containing 7 to 15 digits." placeholder="e.g. +1 555 123 4567" aria-invalid={Boolean(fieldErrors.mobileNumber)} />
                {fieldErrors.mobileNumber && <small className="field-error">{fieldErrors.mobileNumber}</small>}
              </label>
              <label className="field full-width">
                <span>Delivery address</span>
                <textarea name="address" value={customer.address} onChange={updateCustomer} autoComplete="street-address" required maxLength={500} rows={3} placeholder="Street, apartment, city, ZIP code" aria-invalid={Boolean(fieldErrors.address)} />
                {fieldErrors.address && <small className="field-error">{fieldErrors.address}</small>}
              </label>
            </div>
          </form>
        </section>

        <aside className="panel summary-panel" aria-labelledby="summary-heading">
          <div className="section-heading summary-heading">
            <h2 id="summary-heading">Order summary</h2>
          </div>
          {selectedItems.length === 0 ? (
            <p className="empty-cart">Your basket is empty. Add something tasty to continue.</p>
          ) : (
            <div className="summary-items">
              {selectedItems.map((item) => (
                <div className="summary-line" key={item.id}>
                  <span>{quantities[item.id]} × {item.name}</span>
                  <strong>{money(item.price * quantities[item.id])}</strong>
                </div>
              ))}
            </div>
          )}
          <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
          {requestError && <p className="request-error" role="alert">{requestError}</p>}
          <button className="primary-button place-order" type="submit" form="checkout-form" disabled={submitting || menuLoading || Boolean(menuLoadError) || selectedItems.length === 0}>
            {submitting ? "Placing order..." : "Place order"} <span aria-hidden="true">→</span>
          </button>
          <p className="total-note">Final total is calculated and confirmed by the server.</p>
        </aside>
      </div>
      <footer>Made fresh. Delivered with care.</footer>
    </main>
  );
}

export default App;
