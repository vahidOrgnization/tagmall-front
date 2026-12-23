"use server";

import {
  handleUnexpectedSellerAuthError,
  requestSellerAuth,
  withSession,
} from "@/lib/server/sellerSession";

const invalidId = { ok: false, status: 422, message: "شناسه معتبر نیست." };
const orders = "/orders";
const conversations = "/messages/conversations";


async function requestPanel(method, url, { params, data } = {}) {
  if (!url) return invalidId;

  try {
    return await withSession((accessToken) =>
      requestSellerAuth({ url, method, params, data, accessToken }),
    );
  } catch (err) {
    return handleUnexpectedSellerAuthError("seller panel request", err);
  }
}

function itemPath(base, id, suffix = "") {
  if (typeof id === "number" && Number.isSafeInteger(id) && id > 0) id = String(id);
  const invalidCharacter = base === orders ? /[^a-z0-9-]/i : /[^0-9]/;
  if (typeof id !== "string" || !id || invalidCharacter.test(id)) return null;
  return `${base}/${id}${suffix}`;
}


export async function getSellerOrders(params) {
  return requestPanel("GET", orders, { params });
}

export async function getSellerOrder(order) {
  return requestPanel("GET", itemPath(orders, order));
}

export async function confirmSellerOrder(order) {
  return requestPanel("POST", itemPath(orders, order, "/confirm"));
}

export async function cancelSellerOrder(order, data) {
  return requestPanel("POST", itemPath(orders, order, "/cancel"), { data });
}

export async function submitSellerOrderTrackingCode(order, data) {
  return requestPanel("POST", itemPath(orders, order, "/tracking-code"), { data });
}

export async function submitSellerOrderDeliveryCode(order, data) {
  return requestPanel("POST", itemPath(orders, order, "/delivery-code"), { data });
}

export async function generateSellerOrderLabels(order, itemId) {
  return requestPanel("POST", itemPath(orders, order, "/labels"), {
    data: itemId == null ? undefined : { item_id: itemId },
  });
}


export async function requestSellerProductEdit(product) {
  return requestPanel("POST", itemPath("/products", product, "/edit-request"));
}

export async function getSellerProducts(params) {
  return requestPanel("GET", "/products", { params });
}

export async function getSellerCatalogProducts(params) {
  return requestPanel("GET", "/catalog", { params });
}

export async function saveSellerListing(data, id) {
  return id
    ? requestPanel("PATCH", itemPath("/listings", id), { data })
    : requestPanel("POST", "/listings", { data });
}

export async function attachSellerInventory(data) {
  return requestPanel("POST", "/inventories", { data });
}

export async function updateSellerInventories(inventories) {
  return requestPanel("PATCH", "/inventories", { data: { inventories } });
}

export async function updateSellerInventory(inventory, data) {
  return requestPanel("PATCH", itemPath("/inventories", inventory), { data });
}


export async function getSellerStores() {
  return requestPanel("GET", "/stores");
}

export async function createSellerStore(data) {
  return requestPanel("POST", "/stores", { data });
}

export async function updateSellerStore(store, data) {
  return requestPanel("PATCH", itemPath("/stores", store), { data });
}


function messageQuery(params) {
  // Laravel's boolean query validation accepts 1/0, not "true"/"false".
  return typeof params?.unread_only === "boolean"
    ? { ...params, unread_only: Number(params.unread_only) }
    : params;
}

export async function getSellerConversations(params) {
  return requestPanel("GET", conversations, { params: messageQuery(params) });
}

export async function getSellerConversationMessages(conversation, params) {
  return requestPanel("GET", itemPath(conversations, conversation, "/messages"), {
    params: messageQuery(params),
  });
}

export async function sendSellerConversationMessage(conversation, data) {
  // Use FormData with repeated attachments[] fields when sending files.
  return requestPanel("POST", itemPath(conversations, conversation, "/messages"), { data });
}


export async function getSellerSettlements(params) {
  return requestPanel("GET", "/finance/settlements", { params });
}


export async function getSellerCampaignEvents(params) {
  return requestPanel("GET", "/campaigns/events", { params });
}

export async function getSellerCampaigns(params) {
  return requestPanel("GET", "/campaigns", { params });
}

export async function applyForSellerCampaign(data) {
  return requestPanel("POST", "/campaigns/applications", { data });
}


export async function getSellerProfile() {
  return requestPanel("GET", "/profile");
}

export async function updateSellerProfile(data) {
  return requestPanel("PATCH", "/profile", { data });
}

export async function getSellerUsers(params) {
  return requestPanel("GET", "/users", { params });
}

export async function saveSellerUser(id, data) {
  return id
    ? requestPanel("PATCH", itemPath("/users", id), { data })
    : requestPanel("POST", "/users", { data });
}
