import axios from "axios";

const instance = axios.create({
  baseURL: process.env.API_BASE_URL || "https://backend.tagmall.ir/api/v1/",
});

export default instance;
