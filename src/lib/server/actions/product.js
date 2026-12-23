"use server";

import http from "@/app/api/axiosInstance";
import { getBuyerAuthorizationHeaders } from "@/lib/server/buyerSession";

/** Plain serializable error for Server → Client Component props */
function toPlainError(err) {
  return {
    message: err?.response?.data?.message || err?.message || "خطا در دریافت اطلاعات",
    status: err?.response?.status || null,
  };
}

// Get product details (no token required)
export async function getProductById(productId) {
  try {
    const response = await http({
      url: `/products/${productId}`,
      method: "GET",
    });
    return { productRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development")
      console.error("Error fetching product: ", { status: err?.response?.status, code: err?.code });
    return { productErr: toPlainError(err) };
  }
}

// Resolve variant and inventories based on selected attribute values (no token required)
export async function resolveVariant(bodyData) {
  try {
    const response = await http({
      url: "/products/resolve-variant",
      method: "POST",
      data: bodyData,
    });
    return { resolveVariantRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development")
      console.error("Error resolving variant: ", {
        status: err?.response?.status,
        code: err?.code,
      });
    return { resolveVariantErr: toPlainError(err) };
  }
}

// Get product comments list
export async function getProductComments(productId) {
  try {
    const config = {
      url: "/comments",
      method: "GET",
      params: {
        type: "product",
        id: productId,
      },
    };

    config.headers = await getBuyerAuthorizationHeaders();

    const response = await http(config);
    return { commentsRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development")
      console.error("Error fetching comments: ", {
        status: err?.response?.status,
        code: err?.code,
      });
    return { commentsErr: toPlainError(err) };
  }
}

// Create new comment
export async function createComment(bodyData) {
  try {
    const response = await http({
      url: "/comments",
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { createCommentRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development")
      console.error("Error creating comment: ", { status: err?.response?.status, code: err?.code });
    return { createCommentErr: toPlainError(err) };
  }
}

// Update existing comment
export async function updateComment(commentId, bodyData) {
  try {
    const response = await http({
      url: `/comments/${commentId}`,
      method: "PUT",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { updateCommentRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development")
      console.error("Error updating comment: ", { status: err?.response?.status, code: err?.code });
    return { updateCommentErr: toPlainError(err) };
  }
}

// Delete comment
export async function deleteComment(commentId) {
  try {
    const response = await http({
      url: `/comments/${commentId}`,
      method: "DELETE",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteCommentRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development")
      console.error("Error deleting comment: ", { status: err?.response?.status, code: err?.code });
    return { deleteCommentErr: toPlainError(err) };
  }
}

// Toggle comment like/unlike
export async function toggleCommentLike(commentId) {
  try {
    const response = await http({
      url: `/comments/${commentId}/like`,
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { likeRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development")
      console.error("Error toggling like: ", { status: err?.response?.status, code: err?.code });
    return { likeErr: toPlainError(err) };
  }
}
