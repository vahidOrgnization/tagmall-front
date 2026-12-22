"use server";

import { logActionError, serializeActionError } from "@/lib/server/actionError";

import http from "@/app/api/axiosInstance";
import { getBuyerAuthorizationHeaders } from "@/lib/server/buyerSession";

// Get cart items list with financial summary
export async function getCart() {
  try {
    const response = await http({
      url: "/cart",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { cartRes: response.data };
  } catch (err) {
    logActionError("Error fetching cart: ", err);
    return { cartErr: serializeActionError(err) };
  }
}

// Add item to cart
export async function addCartItem(bodyData) {
  try {
    const response = await http({
      url: "/cart",
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { addCartItemRes: response.data };
  } catch (err) {
    logActionError("Error adding cart item: ", err);
    return { addCartItemErr: serializeActionError(err) };
  }
}

// Update item quantity in cart
export async function updateCartItem(itemId, bodyData) {
  try {
    const response = await http({
      url: `/cart/${itemId}`,
      method: "PATCH",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { updateCartItemRes: response.data };
  } catch (err) {
    logActionError("Error updating cart item: ", err);
    return { updateCartItemErr: serializeActionError(err) };
  }
}

// Remove item from cart
export async function deleteCartItem(itemId) {
  try {
    const response = await http({
      url: `/cart/${itemId}`,
      method: "DELETE",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteCartItemRes: response.data };
  } catch (err) {
    logActionError("Error deleting cart item: ", err);
    return { deleteCartItemErr: serializeActionError(err) };
  }
}

// Get invoice before payment
export async function getCartInvoice() {
  try {
    const response = await http({
      url: "/cart/invoice",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { invoiceRes: response.data };
  } catch (err) {
    logActionError("Error fetching invoice: ", err);
    return { invoiceErr: serializeActionError(err) };
  }
}

// Get notes list for a cart item
export async function getCartItemNotes(itemId) {
  try {
    const response = await http({
      url: `/cart/${itemId}/notes`,
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { notesRes: response.data };
  } catch (err) {
    logActionError("Error fetching notes: ", err);
    return { notesErr: serializeActionError(err) };
  }
}

// Create new note for a cart item
export async function createCartItemNote(itemId, bodyData) {
  try {
    const response = await http({
      url: `/cart/${itemId}/notes`,
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { createNoteRes: response.data };
  } catch (err) {
    logActionError("Error creating note: ", err);
    return { createNoteErr: serializeActionError(err) };
  }
}

// Update a note on cart item
export async function updateCartItemNote(itemId, noteId, bodyData) {
  try {
    const response = await http({
      url: `/cart/${itemId}/notes/${noteId}`,
      method: "PATCH",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { updateNoteRes: response.data };
  } catch (err) {
    logActionError("Error updating note: ", err);
    return { updateNoteErr: serializeActionError(err) };
  }
}

// Delete a note from cart item
export async function deleteCartItemNote(itemId, noteId) {
  try {
    const response = await http({
      url: `/cart/${itemId}/notes/${noteId}`,
      method: "DELETE",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteNoteRes: response.data };
  } catch (err) {
    logActionError("Error deleting note: ", err);
    return { deleteNoteErr: serializeActionError(err) };
  }
}

// Checkout and start payment process
export async function checkoutOrder(bodyData) {
  try {
    const response = await http({
      url: "/orders/checkout",
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { checkoutRes: response.data };
  } catch (err) {
    logActionError("Error checking out: ", err);
    return { checkoutErr: serializeActionError(err) };
  }
}

// Get user orders list (paginated 15 items)
export async function getUserOrders(page = 1) {
  try {
    const response = await http({
      url: `/orders?page=${page}`,
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { ordersRes: response.data };
  } catch (err) {
    logActionError("Error fetching orders: ", err);
    return { ordersErr: serializeActionError(err) };
  }
}

// Get order details by ID
export async function getOrderById(orderId) {
  try {
    const response = await http({
      url: `/orders/${orderId}`,
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { orderRes: response.data };
  } catch (err) {
    logActionError("Error fetching order: ", err);
    return { orderErr: serializeActionError(err) };
  }
}

// Cancel order (only pending, reserved, or awaiting_payment status)
export async function cancelOrder(orderId) {
  try {
    const response = await http({
      url: `/orders/${orderId}/cancel`,
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { cancelOrderRes: response.data };
  } catch (err) {
    logActionError("Error cancelling order: ", err);
    return { cancelOrderErr: serializeActionError(err) };
  }
}
