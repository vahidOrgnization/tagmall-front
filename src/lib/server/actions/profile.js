"use server";

import { logActionError, serializeActionError } from "@/lib/server/actionError";

import http from "@/app/api/axiosInstance";
import {
  clearBuyerSession,
  getBuyerAuthorizationHeaders,
  saveBuyerUser,
} from "@/lib/server/buyerSession";

export async function logoutUser() {
  try {
    const response = await http({
      url: "/auth/logout",
      method: "POST",
      headers: await getBuyerAuthorizationHeaders(),
    });
    await clearBuyerSession();
    return { logoutRes: response.data };
  } catch (err) {
    logActionError("Error logging out user: ", err);
    return { logoutErr: serializeActionError(err) };
  }
}

export async function getUserProfile() {
  try {
    const response = await http({
      url: "/auth/profile",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { userProfileRes: response.data };
  } catch (err) {
    logActionError("Error getting user profile: ", err);
    return { userProfileErr: serializeActionError(err) };
  }
}

export async function updateUserProfileAvatar(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/change-avatar",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });

    if (response.data?.data?.user) {
      await saveBuyerUser(JSON.stringify(response.data.data.user));
    }

    return { updateProfileRes: response.data };
  } catch (err) {
    logActionError("Error updating user profile: ", err);
    return { updateProfileErr: serializeActionError(err) };
  }
}

export async function getWalletAmount() {
  try {
    const response = await http({
      url: "/auth/wallet",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { getWalletRes: response.data };
  } catch (err) {
    logActionError("Error getting wallet amount: ", err);
    return { getWalletErr: serializeActionError(err) };
  }
}

export async function chargeWalletAmount(bodyData) {
  try {
    const response = await http({
      url: "/auth/wallet",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { chargeWalletRes: response.data };
  } catch (err) {
    logActionError("Error charging wallet: ", err);
    return { chargeWalletErr: serializeActionError(err) };
  }
}

export async function sellerPanelUrl() {
  try {
    const response = await http({
      url: "/seller-panel-url",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { sellerPanelRes: response.data };
  } catch (err) {
    logActionError("Error getting seller panel url: ", err);
    return { sellerPanelErr: serializeActionError(err) };
  }
}

export async function getUserAddresses() {
  try {
    const response = await http({
      url: "/auth/profile/user-addresses",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { getAddressesRes: response.data };
  } catch (err) {
    logActionError("Error getting user addresses: ", err);
    return { getAddressesErr: serializeActionError(err) };
  }
}

export async function submitUserAddress(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/user-addresses",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { submitAddressRes: response.data };
  } catch (err) {
    logActionError("Error submitting user address: ", err);
    return { submitAddressErr: serializeActionError(err) };
  }
}

export async function updateUserAddress(bodyData, id) {
  try {
    const response = await http({
      url: `/auth/profile/user-addresses/${id}`,
      method: "PUT",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { updateAddressRes: response.data };
  } catch (err) {
    logActionError("Error updating user addresses: ", err);
    return { updateAddressErr: serializeActionError(err) };
  }
}

export async function setDefaultAddress(id) {
  try {
    const response = await http({
      url: `/auth/profile/user-addresses/${id}`,
      method: "PATCH",
      data: { is_default: true },
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { setDefaultAddressRes: response.data };
  } catch (err) {
    logActionError("Error setting default address: ", err);
    return { setDefaultAddressErr: serializeActionError(err) };
  }
}

export async function deleteUserAddress(id) {
  try {
    const response = await http({
      url: `/auth/profile/user-addresses/${id}`,
      method: "DELETE",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteAddressRes: response.data };
  } catch (err) {
    logActionError("Error deleting user addresses: ", err);
    return { deleteAddressErr: serializeActionError(err) };
  }
}

export async function getUserEmails() {
  try {
    const response = await http({
      url: "/auth/profile/emails",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { getEmailsRes: response.data };
  } catch (err) {
    logActionError("Error getting user emails: ", err);
    return { getEmailsErr: serializeActionError(err) };
  }
}

export async function sendEmailOtp(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/emails/send-otp",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { sendEmailOtpRes: response.data };
  } catch (err) {
    logActionError("Error sending email otp: ", err);
    return { sendEmailOtpErr: serializeActionError(err) };
  }
}

export async function verifyEmailOtp(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/emails/verify-otp",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { verifyEmailOtpRes: response.data };
  } catch (err) {
    logActionError("Error verifying email otp: ", err);
    return { verifyEmailOtpErr: serializeActionError(err) };
  }
}

export async function setDefaultEmail(id) {
  try {
    const response = await http({
      url: `/auth/profile/emails/${id}/set-default`,
      method: "PATCH",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { setDefaultEmailRes: response.data };
  } catch (err) {
    logActionError("Error setting default email: ", err);
    return { setDefaultEmailErr: serializeActionError(err) };
  }
}

export async function getUserMobiles() {
  try {
    const response = await http({
      url: "/auth/profile/mobiles",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { getMobilesRes: response.data };
  } catch (err) {
    logActionError("Error getting user mobiles: ", err);
    return { getMobilesErr: serializeActionError(err) };
  }
}

export async function sendMobileOtp(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/mobiles/send-otp",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { sendMobileOtpRes: response.data };
  } catch (err) {
    logActionError("Error sending mobile otp: ", err);
    return { sendMobileOtpErr: serializeActionError(err) };
  }
}

export async function verifyMobileOtp(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/mobiles/verify-otp",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { verifyMobileOtpRes: response.data };
  } catch (err) {
    logActionError("Error verifying mobile otp: ", err);
    return { verifyMobileOtpErr: serializeActionError(err) };
  }
}

export async function setDefaultMobile(id) {
  try {
    const response = await http({
      url: `/auth/profile/mobiles/${id}/set-default`,
      method: "PATCH",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { setDefaultMobileRes: response.data };
  } catch (err) {
    logActionError("Error setting default mobile: ", err);
    return { setDefaultMobileErr: serializeActionError(err) };
  }
}

export async function deleteUserMobile(id) {
  try {
    const response = await http({
      url: `/auth/profile/mobiles/${id}`,
      method: "DELETE",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteMobileRes: response.data };
  } catch (err) {
    logActionError("Error deleting user mobile: ", err);
    return { deleteMobileErr: serializeActionError(err) };
  }
}

export async function getUserSessions(mobile = null) {
  try {
    const url = mobile ? `/auth/profile/sessions?mobile=${mobile}` : "/auth/profile/sessions";
    const response = await http({
      url,
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { getSessionsRes: response.data };
  } catch (err) {
    logActionError("Error getting user sessions: ", err);
    return { getSessionsErr: serializeActionError(err) };
  }
}

export async function deleteMultipleSessions(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/sessions/multiple-delete",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteSessionsRes: response.data };
  } catch (err) {
    logActionError("Error deleting sessions: ", err);
    return { deleteSessionsErr: serializeActionError(err) };
  }
}

export async function getUserBankAccounts() {
  try {
    const response = await http({
      url: "/auth/profile/bank-accounts",
      method: "GET",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { getBankAccountsRes: response.data };
  } catch (err) {
    logActionError("Error getting user bank accounts: ", err);
    return { getBankAccountsErr: serializeActionError(err) };
  }
}

export async function submitBankAccount(bodyData) {
  try {
    const response = await http({
      url: "/auth/profile/bank-accounts",
      method: "POST",
      data: bodyData,
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { submitBankAccountRes: response.data };
  } catch (err) {
    logActionError("Error submitting bank account: ", err);
    return { submitBankAccountErr: serializeActionError(err) };
  }
}

export async function setDefaultBankAccount(id) {
  try {
    const response = await http({
      url: `/auth/profile/bank-accounts/${id}/set-default`,
      method: "PATCH",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { setDefaultBankAccountRes: response.data };
  } catch (err) {
    logActionError("Error setting default bank account: ", err);
    return { setDefaultBankAccountErr: serializeActionError(err) };
  }
}

export async function deleteUserBankAccount(id) {
  try {
    const response = await http({
      url: `/auth/profile/bank-accounts/${id}`,
      method: "DELETE",
      headers: await getBuyerAuthorizationHeaders(),
    });
    return { deleteBankAccountRes: response.data };
  } catch (err) {
    logActionError("Error deleting user bank account: ", err);
    return { deleteBankAccountErr: serializeActionError(err) };
  }
}
