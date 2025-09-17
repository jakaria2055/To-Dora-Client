import axios from "axios";
import { create } from "zustand";
import { unauthorized } from "../utility/utility";

// const Base_URL="http://localhost:8080/api/v1";
const Base_URL = "https://to-dora-server.vercel.app/api/v1";

const TaskStore = create((set) => ({
  TaskForm: {
    title: "",
    description: "",
    deadline: "",
    img: "",
  },
  TaskFormOnChange: (name, value) => {
    set((state) => ({
      TaskForm: {
        ...state.TaskForm,
        [name]: value,
      },
    }));
  },

  EditTaskForm: {
    title: "",
    description: "",
    deadline: "",
    img: "",
  },
  EditTaskFormOnChange: (name, value) => {
    set((state) => ({
      EditTaskForm: {
        ...state.EditTaskForm,
        [name]: value,
      },
    }));
  },

  TaskList: null,
  TaskListRequest: async () => {
    try {
      let res = await axios.get(`${Base_URL}/tasks`,{
        headers:{
          accesstoken: localStorage.getItem("accesstoken")
        }
      })
      if (res.data.status === "success") {
        set({ TaskList: res.data.data });
        set({EditTaskForm: res.data.data})
      }
    } catch (e) {
      unauthorized(e.response?.status);
    }
  },

  TaskCreateRequest: async (PostBody) => {
    try {
      set({ TaskList: null });
      let res = await axios.post(`${Base_URL}/tasks/create`, PostBody,{
        headers:{
          accesstoken: localStorage.getItem("accesstoken")
        }
      });
      return res.data["status"] === "success";
    } catch (e) {
      unauthorized(e.response.status);
    }
  },

TaskUpdateRequest: async (taskId, PostBody) => {
  try {
    set({ TaskList: null });
    let res = await axios.patch(`${Base_URL}/tasks/update/${taskId}`, PostBody,{
        headers:{
          accesstoken: localStorage.getItem("accesstoken")
        }
      });
    return res.data.status === "success";
  } catch (e) {
    unauthorized(e.response?.status);
    return false;
  }
},


  RemoveTaskRequest: async (taskId) => {
    try {
      await axios.delete(`${Base_URL}/tasks/delete/${taskId}`,{
        headers:{
          accesstoken: localStorage.getItem("accesstoken")
        }
      });
    } catch (e) {
      unauthorized(e.response.status);
    }
  },
}));

export default TaskStore;
