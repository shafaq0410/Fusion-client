import { useSelector } from "react-redux";
import LeaveCombined from "./components/LeaveCombined";
import ApproveLeave from "./components/ApproveLeave";
import { getModuleRole } from "./roleAccess";

function LeaveFeature() {
  const role = getModuleRole(useSelector((state) => state.user.role));

  if (role === "hod") {
    return <ApproveLeave />;
  }

  return <LeaveCombined />;
}

export default LeaveFeature;
