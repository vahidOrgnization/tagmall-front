"use server";

import { logActionError, serializeActionError } from "@/lib/server/actionError";

import http from "@/app/api/axiosInstance";
import { getBuyerAuthorizationHeaders } from "@/lib/server/buyerSession";

// Get user chats list
export async function getConversations() {
  try {
    const response = await http({
      url: "/support/conversations",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { conversationsRes: response.data };
  } catch (err) {
    logActionError("Error fetching conversations: ", err);
    return { conversationsErr: serializeActionError(err) };
  }
}

// Start a new chat or recover it
export async function createConversation(bodyData) {
  try {
    const response = await http({
      url: "/support/conversations",
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
      data: bodyData,
    });
    return { createConversationRes: response.data };
  } catch (err) {
    logActionError("Error creating conversation: ", err);
    return { createConversationErr: serializeActionError(err) };
  }
}

// Get chat's messages
export async function getConversationMessages(conversationId) {
  try {
    const response = await http({
      url: `/support/conversations/${conversationId}/messages`,
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { messagesRes: response.data };
  } catch (err) {
    logActionError("Error fetching messages: ", err);
    return { messagesErr: serializeActionError(err) };
  }
}

// Send a message in the chat
export async function sendMessage(conversationId, bodyData) {
  try {
    const response = await http({
      url: `/support/conversations/${conversationId}/messages`,
      method: "POST",
      headers: {
        ...(await getBuyerAuthorizationHeaders()),
        "Content-Type": "multipart/form-data",
      },
      data: bodyData,
    });
    return { sendMessageRes: response.data };
  } catch (err) {
    logActionError("Error sending message: ", err);
    return { sendMessageErr: serializeActionError(err) };
  }
}

// Delete a message from the chat
export async function deleteMessage(messageId) {
  try {
    const response = await http({
      url: `/support/messages/${messageId}`,
      method: "DELETE",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteMessageRes: response.data };
  } catch (err) {
    logActionError("Error deleting message: ", err);
    return { deleteMessageErr: serializeActionError(err) };
  }
}

// Delete a chat
export async function deleteConversations(bodyData) {
  try {
    const response = await http({
      url: `/support/conversations/delete-many`,
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteConversationRes: response.data };
  } catch (err) {
    logActionError("Error deleting conversation: ", err);
    return { deleteConversationErr: serializeActionError(err) };
  }
}

// Get preset messages for a user
export async function getPresetMessages(userId) {
  try {
    const response = await http({
      url: `/support/users/preset-messages`,
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { presetMessagesRes: response.data };
  } catch (err) {
    logActionError("Error fetching preset messages: ", err);
    return { presetMessagesErr: serializeActionError(err) };
  }
}
