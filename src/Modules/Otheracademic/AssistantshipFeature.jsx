import { useSelector } from "react-redux";
import { Alert } from "@mantine/core";
import TAform from "./components/TA_supervisorCombined";
import Hod from "./components/Hod";
import ThesisSupervisor from "./components/ThesisSupervisor";
import AcadAdmin from "./components/Acad_admin";
import { getModuleRole } from "./roleAccess";

function AssistantshipFeature() {
  const role = getModuleRole(useSelector((state) => state.user.role));
  const isPgStudent = useSelector((state) => state.user.is_pg_student);

  if (role === "student" && !isPgStudent) {
    return (
      <Alert color="yellow">
        Assistantship is available only for PG students.
      </Alert>
    );
  }

  if (role === "thesis_supervisor") {
    return <ThesisSupervisor />;
  }

  if (role === "admin" || role === "hod") {
    return <Hod />;
  }

  if (role === "acadadmin") {
    return <AcadAdmin />;
  }

  if (
    role === "ta_supervisor" ||
    role === "dean_academic" ||
    role === "director"
  ) {
    return (
      <Alert color="blue">
        Assistantship review is handled through Supervisor, Department Admin,
        HOD, and Academic Admin stages.
      </Alert>
    );
  }

  return <TAform />;
}

export default AssistantshipFeature;
