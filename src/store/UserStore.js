import Cookies from "js-cookie";
import { create } from "zustand";
import axios from "axios";
import { setEmail } from "../utility/utility";

// const Base_URL = "http://localhost:8080/api/v1";
const Base_URL = "https://to-dora-server.vercel.app/api/v1";

const UserStore = create((set) => ({
  // isLogin: () => {
  //   return !!Cookies.get("accesstoken");
  // },

  isLogin: () => {
    return !!localStorage.getItem("accesstoken");
  },

  UserFormData: { email: "", password: "" },
  UserFormChange: (name, value) => {
    set((state) => ({
      UserFormData: {
        ...state.UserFormData,
        [name]: value,
      },
    }));
  },

  VerifyFormData: { email: "", otp: "" },
  VerifyFormChange: (name, value) => {
    set((state) => ({
      VerifyFormData: {
        ...state.VerifyFormData,
        [name]: value,
      },
    }));
  },

  isFormSubmit: false,
  UserCreateRequest: async (postBody) => {
    set({ isFormSubmit: true });
    let res = await axios.post(`${Base_URL}/auth/register`, postBody);
    setEmail(postBody.email);
    set((state) => ({
      VerifyFormData: { ...state.VerifyFormData, email: postBody.email },
    }));

    set({ isFormSubmit: false });
    return res.data["status"] == "success";
  },

  VerifyOTPRequest: async (postBody) => {
    set({ isFormSubmit: true });
    let res = await axios.post(`${Base_URL}/auth/verify`, postBody);
    set({ isFormSubmit: false });
    return res.data["status"] === "success";
  },

  LoginRequest: async (postBody) => {
    set({ isFormSubmit: true });
    let res = await axios.post(`${Base_URL}/auth/login`, postBody);
    if (res.data["status"] === "success") {
      // ⬇️ Save tokens here
      localStorage.setItem("accesstoken", res.data.accesstoken);
      localStorage.setItem("refreshtoken", res.data.refreshtoken);
      return true;
    }
    set({ isFormSubmit: false });
    return res.data["status"] === "success";
  },

  UserLogoutRequest: async () => {
    set({ isFormSubmit: true });
    try {
      const accesstoken = localStorage.getItem("accesstoken");
      const refreshtoken = localStorage.getItem("refreshtoken");

      let res = await axios.post(
        `${Base_URL}/auth/logout`,
        { refreshtoken }, // Send refresh token in body as backup
        {
          headers: {
            accesstoken: accesstoken, // Send access token in header
          },
          // Remove withCredentials: true since we're not using cookies
        }
      );

      // Clear tokens from localStorage
      localStorage.removeItem("accesstoken");
      localStorage.removeItem("refreshtoken");

      set({ isFormSubmit: false });
      return res.data["status"] === "success";
    } catch (e) {
      console.log(e);
      // Clear tokens even on error
      localStorage.removeItem("accesstoken");
      localStorage.removeItem("refreshtoken");
      set({ isFormSubmit: false });
      return false;
    }
  },
}));

export default UserStore;
