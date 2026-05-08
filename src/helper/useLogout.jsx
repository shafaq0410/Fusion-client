import { useNavigate } from "react-router-dom";
import { showNotification } from "@mantine/notifications";
import axios from "axios";
import { CheckCircle, XCircle } from "@phosphor-icons/react"; // Optional for adding icons to notifications
import { logoutRoute } from "../routes/dashboardRoutes";

const useLogout = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const token = localStorage.getItem("authToken");

    try {
      await axios.post(
        logoutRoute,
        {},
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
      showNotification({
        title: "Logged Out",
        message: "You have been logged out successfully.",
        color: "green",
        icon: <CheckCircle size={18} />,
      });
    } catch (err) {
      console.error("Logout error:", err);
      showNotification({
        title: "Logout Failed",
        message: "Session cleared locally. Redirecting to login page.",
        color: "red",
        icon: <XCircle size={18} />,
      });
    } finally {
      localStorage.removeItem("authToken");
      navigate("/accounts/login");
    }
  };

  return { handleLogout };
};

export default useLogout;
