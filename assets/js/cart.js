/**
 * Cart Logic using localStorage
 */
import { showToast } from './utils.js';

const CART_KEY = 'shopping_cart';

export const getCart = () => {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : [];
};

export const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
};

export const addToCart = (product) => {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += 1;
        showToast(`Increased quantity of ${product.name || product.title}`, 'info');
    } else {
        cart.push({ ...product, quantity: 1 });
        showToast(`${product.name || product.title} added to cart`, 'success');
    }

    saveCart(cart);
};

export const removeFromCart = (productId) => {
    const cart = getCart();
    const newCart = cart.filter(item => item.id !== productId);
    saveCart(newCart);
    showToast('Item removed from cart', 'info');
    return newCart;
};

export const updateQuantity = (productId, change) => {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);

    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            return removeFromCart(productId);
        } else {
            saveCart(cart);
        }
    }
    return getCart();
};

export const getCartTotal = () => {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
};

export const getCartCount = () => {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
};

export const clearCart = () => {
    localStorage.removeItem(CART_KEY);
    updateCartBadge();
    showToast('Cart cleared', 'info');
};

// Update the badge in the header
export const updateCartBadge = () => {
    const count = getCartCount();
    const badge = document.getElementById('cart-count');
    if (badge) {
        badge.innerText = count;
        badge.classList.toggle('hidden', count === 0);
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', updateCartBadge);
