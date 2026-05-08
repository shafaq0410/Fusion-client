import { useEffect, useCallback } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import {
  setUserName,
  setRollNo,
  setIsPgStudent,
  setRoles,
  setRole,
  setAccessibleModules,
  setCurrentAccessibleModules,
} from "../redux/userslice";
import { authRoute } from "../routes/globalRoutes";

function ValidateAuth() {
  const dispatch = useDispatch();

  const validateUser = useCallback(async () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      console.warn(
        "No authentication token found. Proceeding without auth for development.",
      );
      // Allow proceeding without token for development
      return;
    }

    try {
      const { data } = await axios.get(authRoute, {
        headers: { Authorization: `Token ${token}` },
      });

      const {
        name,
        designation_info = [],
        accessible_modules = [],
        last_selected_role,
        roll_no,
        is_pg_student,
      } = data;

      console.log("User Data:", data);

      dispatch(setUserName(name));
      dispatch(setRollNo(roll_no));
      dispatch(setIsPgStudent(is_pg_student));
      dispatch(setRoles(designation_info));

      const selectedRole = last_selected_role || designation_info[0] || null;
      if (selectedRole) dispatch(setRole(selectedRole));

      dispatch(setAccessibleModules(accessible_modules));
      dispatch(setCurrentAccessibleModules());
    } catch (error) {
      console.error("User validation failed:", error);
      // Allow proceeding without valid token for development
      console.warn(
        "Proceeding without authentication validation for development.",
      );
    }
  }, [dispatch]);

  useEffect(() => {
    validateUser();
  }, [validateUser]);

  return null;
}

export default ValidateAuth;
