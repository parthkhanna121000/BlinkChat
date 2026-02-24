"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import Cookies from "js-cookie";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

/* ============================
   Service URLs
============================ */
export const user_service = process.env.NEXT_PUBLIC_USER_SERVICE || "http://localhost:5000";
export const chat_service = process.env.NEXT_PUBLIC_CHAT_SERVICE || "http://localhost:5002";

/* ============================
   Interfaces
============================ */
export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Chat {
  _id: string;
  users: string[];
  latestMessage: {
    text: string;
    sender: string;
  };
  createdAt: string;
  updatedAt: string;
  unseenCount?: number;
}

export interface Chats {
  _id: string;
  user: User;
  chat: Chat;
}

interface FetchChatsResponse {
  chats: Chats[];
}

interface FetchUsersResponse {
  users: User[];
}

interface AppContextType {
  user: User | null;
  loading: boolean;
  isAuth: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setIsAuth: React.Dispatch<React.SetStateAction<boolean>>;
  logoutUser: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  fetchChats: () => Promise<void>;
  chats: Chats[] | null;
  users: User[] | null;
  setChats: React.Dispatch<React.SetStateAction<Chats[] | null>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

/* ============================
   Axios Error Handler
============================ */
const handleAxiosError = (error: any, fallbackMessage: string, showToast = true) => {
  // Ensure error exists
  if (!error) {
    console.warn("⚠️ Error handler called with no error object");
    return { message: fallbackMessage, isNetworkError: true };
  }

  // Check if it's a network error first
  const isNetworkError = 
    error?.code === 'ERR_NETWORK' || 
    error?.message === 'Network Error' ||
    error?.code === 'ECONNREFUSED' ||
    !error?.response;

  // Only log detailed errors if not a network error (to reduce console noise)
  if (!isNetworkError) {
    console.error("API Error:", {
      message: error?.message || "No message",
      status: error?.response?.status || null,
      data: error?.response?.data || null,
      url: error?.config?.url || "No URL",
    });
  } else {
    const url = error?.config?.url || '';
    const serviceName = url.includes(':5000') ? 'User Service (5000)' : 
                       url.includes(':5002') ? 'Chat Service (5002)' : 
                       'Backend';
    console.warn(`⚠️ ${serviceName} is not available`);
  }

  let message = fallbackMessage;

  if (isNetworkError) {
    const url = error?.config?.url || '';
    const serviceName = url.includes(':5000') ? 'User Service (port 5000)' : 
                       url.includes(':5002') ? 'Chat Service (port 5002)' : 
                       'Backend Service';
    message = `${serviceName} is not available. Please start the backend server.`;
  } else if (error?.response?.data?.message) {
    message = error.response.data.message;
  } else if (error?.message) {
    message = error.message;
  }

  if (showToast && !isNetworkError) {
    toast.error(message);
  }
  
  return { message, isNetworkError };
};

/* ============================
   Provider
============================ */
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState<Chats[] | null>(null);
  const [users, setUsers] = useState<User[] | null>(null);
  const [servicesChecked, setServicesChecked] = useState(false);

  /* ============================
     1. Fetch Current User
  ============================ */
  const fetchUser = async () => {
    const token = Cookies.get("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await axios.get<User>(
        `${user_service}/api/v1/me`,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      setUser(data);
      setIsAuth(true);
    } catch (error: any) {
      const { message, isNetworkError } = handleAxiosError(error, "Failed to fetch user", false);
      
      if (isNetworkError) {
        if (!servicesChecked) {
          toast.error("⚠️ Backend servers not running. Please start User Service (5000) and Chat Service (5002)", {
            duration: 6000,
          });
        }
      } else if (error?.response?.status === 401) {
        setIsAuth(false);
        Cookies.remove("token");
        toast.error("Session expired. Please log in again.");
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
      setServicesChecked(true);
    }
  };

  /* ============================
     2. Logout
  ============================ */
  const logoutUser = async () => {
    Cookies.remove("token");
    setUser(null);
    setIsAuth(false);
    setChats(null);
    setUsers(null);
    toast.success("Logged out successfully");
  };

  /* ============================
     3. Fetch Chats
  ============================ */
  const fetchChats = async () => {
    const token = Cookies.get("token");
    if (!token) return;

    try {
      const { data } = await axios.get<FetchChatsResponse>(
        `${chat_service}/api/v1/chat/all`,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      setChats(data?.chats ?? []);
    } catch (error: any) {
      const { message, isNetworkError } = handleAxiosError(error, "Failed to load chats", false);
      
      if (isNetworkError) {
        setChats([]);
      } else if (error?.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        Cookies.remove("token");
        setIsAuth(false);
      } else {
        toast.error(message);
        setChats([]);
      }
    }
  };

  /* ============================
     4. Fetch Users
  ============================ */
  const fetchUsers = async () => {
    const token = Cookies.get("token");
    if (!token) return;

    try {
      const { data } = await axios.get<FetchUsersResponse>(
        `${user_service}/api/v1/user/all`,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      setUsers(data?.users ?? []);
    } catch (error: any) {
      const { message, isNetworkError } = handleAxiosError(error, "Failed to load users", false);
      
      if (isNetworkError) {
        setUsers([]);
      } else if (error?.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        Cookies.remove("token");
        setIsAuth(false);
      } else {
        toast.error(message);
        setUsers([]);
      }
    }
  };

  /* ============================
     Initialize App
  ============================ */
  useEffect(() => {
    const init = async () => {
      await fetchUser();

      const token = Cookies.get("token");
      if (token) {
        await Promise.allSettled([
          fetchChats(),
          fetchUsers(),
        ]);
      }
    };

    init();
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        isAuth,
        setIsAuth,
        loading,
        logoutUser,
        fetchChats,
        fetchUsers,
        chats,
        users,
        setChats,
      }}
    >
      {children}
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#fff',
            border: '1px solid #374151',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </AppContext.Provider>
  );
};

/* ============================
   Custom Hook
============================ */
export const useAppData = (): AppContextType => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppData must be used within AppProvider");
  }

  return context;
};