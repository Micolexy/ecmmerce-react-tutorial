import { CheckoutHeader } from "./CheckoutHeader";
import "./CheckoutPage.css";
import { formatMoney } from "../../utils/money";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import dayjs from "dayjs";

export function CheckoutPage({ cart, loadCart }) {
  const [deliveryOptions, setDeliveryOptions] = useState([]);
  const [paymentSummarry, setPaymentSummary] = useState(null);

  const navigate = useNavigate();

  const createOrder = async () => {
    await axios.post("/api/orders");
    await loadCart();
    navigate("/orders");
  };

  useEffect(() => {
    const fetchCheckoutData = async () => {
      const response = await axios.get(
        "/api/delivery-options?expand=estimateDeliveryTime",
      );
      setDeliveryOptions(response.data);
    };
    fetchCheckoutData();
  }, []);

  useEffect(() => {
    const fetchSummaryData = async () => {
      const response = await axios.get("/api/payment-summary");
      setPaymentSummary(response.data);
    };
    fetchSummaryData();
  }, [cart]);
  // to update the quantity
  const [updatingQuantity, setUpdatingQuantity] = useState(false);

  const updateQuantity = () => {
    if (updatingQuantity) {
      setUpdatingQuantity(false);
    } else {
      setUpdatingQuantity(true);
    }
  };

  

  return (
    <>
      <title>Checkout</title>
      <link rel="icon" type="image/svg+xml" href="cart-favicon.png" />

      <CheckoutHeader />

      <div className="checkout-page">
        <div className="page-title">Review your order</div>

        <div className="checkout-grid">
          <div className="order-summary">
            {deliveryOptions.length > 0 &&
              cart.map((cartItem) => {
                const selectDeliveryOption = deliveryOptions.find(
                  (deliveryOption) => {
                    return deliveryOption.id === cartItem.deliveryOptionId;
                  },
                );
                const deleteCartItem = async () => {
                  await axios.delete(`/api/cart-items/${cartItem.productId}`);
                  await loadCart();
                };
                return (
                  <div key={cartItem.productId} className="cart-item-container">
                    <div className="delivery-date">
                      Delivery date:{" "}
                      {dayjs(
                        selectDeliveryOption.estimatedDeliveryTimeMs,
                      ).format("dddd, MMMM D")}
                    </div>

                    <div className="cart-item-details-grid">
                      <img
                        className="product-image"
                        src={cartItem.product.image}
                      />

                      <div className="cart-item-details">
                        <div className="product-name">
                          {cartItem.product.name}
                        </div>
                        <div className="product-price">
                          {formatMoney(cartItem.product.priceCents)}
                        </div>
                        <div className="product-quantity">
                          <span>
                            Quantity:{" "}
                            {updatingQuantity ? (
                              <input
                                className="quantity-textinput"
                                type="text"
                              />
                            ) : (
                              <span className="quantity-label">
                                {cartItem.quantity}
                              </span>
                            )}
                          </span>
                          <span
                            onClick={updateQuantity}
                            className="update-quantity-link link-primary"
                          >
                            Update
                          </span>
                          <span
                            onClick={deleteCartItem}
                            className="delete-quantity-link link-primary"
                          >
                            Delete
                          </span>
                        </div>
                      </div>

                      <div className="delivery-options">
                        <div className="delivery-options-title">
                          Choose a delivery option:
                        </div>
                        {deliveryOptions.map((deliveryOption) => {
                          let priceString = "FREE SHIPPING";
                          if (deliveryOption.priceCents > 0) {
                            priceString = `${formatMoney(deliveryOption.priceCents)} - shipping`;
                          }
                          const updateDeliveryOption = async () => {
                            await axios.put(
                              `/api/cart-items/${cartItem.productId}`,
                              { deliveryOptionId: deliveryOption.id },
                            );
                            await loadCart();
                          };

                          return (
                            <div
                              key={deliveryOption.id}
                              className="delivery-option"
                              onClick={updateDeliveryOption}
                            >
                              <input
                                type="radio"
                                checked={
                                  deliveryOption.id ===
                                  cartItem.deliveryOptionId
                                }
                                onChange={() => {}}
                                className="delivery-option-input"
                                name={`delivery-option-${cartItem.productId}`}
                              />
                              <div>
                                <div className="delivery-option-date">
                                  {dayjs(
                                    deliveryOption.estimatedDeliveryTimeMs,
                                  ).format("dddd, MMMM D")}
                                </div>
                                <div className="delivery-option-price">
                                  {priceString}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="payment-summary">
            <div className="payment-summary-title">Payment Summary</div>

            {paymentSummarry && (
              <>
                <div className="payment-summary-row">
                  <div>Items ({paymentSummarry.totalItems}):</div>
                  <div className="payment-summary-money">
                    {formatMoney(paymentSummarry.productCostCents)}
                  </div>
                </div>

                <div className="payment-summary-row">
                  <div>Shipping &amp; handling:</div>
                  <div className="payment-summary-money">
                    {formatMoney(paymentSummarry.shippingCostCents)}
                  </div>
                </div>

                <div className="payment-summary-row subtotal-row">
                  <div>Total before tax:</div>
                  <div className="payment-summary-money">
                    {formatMoney(paymentSummarry.totalCostBeforeTaxCents)}
                  </div>
                </div>

                <div className="payment-summary-row">
                  <div>Estimated tax (10%):</div>
                  <div className="payment-summary-money">
                    {formatMoney(paymentSummarry.taxCents)}
                  </div>
                </div>

                <div className="payment-summary-row total-row">
                  <div>Order total:</div>
                  <div className="payment-summary-money">
                    {formatMoney(paymentSummarry.totalCostCents)}
                  </div>
                </div>

                <button
                  onClick={createOrder}
                  className="place-order-button button-primary"
                >
                  Place your order
                </button>
              </>
            )}
          </div>
        </div>
        {/* created by me */}
        <button
          className="button-secondary"
          onClick={async ({ cartItem }) => {
            const confirmClear = window.confirm(
              "Are you sure you want to clear your cart?",
            );
            if (!confirmClear) return;

            try {
              await axios.delete(`/api/cart-items/${cartItem.productId}`);
              await loadCart();
            } catch (error) {
              console.error("Failed to clear cart:", error);
            }
          }}
        >
          Clear All Cart
        </button>
      </div>
    </>
  );
}
