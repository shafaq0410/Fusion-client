import { useState } from "react";
import { Flex } from "@mantine/core";
import { useSelector } from "react-redux";

import CustomBreadcrumbs from "../../components/Breadcrumbs";
import ModuleTabs from "../../components/moduleTabs";
import RegisteredCourses from "./RegisteredCourses";
import DeletePreRegistration from "./DeletePreRegistration";
import GenerateStudentList from "./GenerateStudentList";
import ViewRollList from "./ViewRollList";
import AllocateCourses from "./AllocateCourses";
import VerifyStudentRegistration from "./VerifyStudentRegistration";
import AllotCourses from "./AllotCourses";

function AcademicPage() {
  const [activeTab, setActiveTab] = useState("0");
  const role = useSelector((state) => state.user.role);

  let tabItems;
  let tabComponents;

  if (role === "acadadmin" || role === "studentacadadmin") {
    tabItems = [
      { title: "Delete Pre-Registration" },
      { title: "Generate Student List" },
      { title: "Allocate Courses" },
      { title: "Verify Student Registration" },
      { title: "Allot Courses" },
    ];
    tabComponents = [
      DeletePreRegistration,
      GenerateStudentList,
      AllocateCourses,
      VerifyStudentRegistration,
      AllotCourses,
    ];
  } else if (
    role === "faculty" ||
    role === "Associate Professor" ||
    role === "Assistant Professor" ||
    role === "Professor"
  ) {
    tabItems = [{ title: "View Roll List" }];
    tabComponents = [ViewRollList];
  } else {
    tabItems = [{ title: "Registered Courses" }];
    tabComponents = [RegisteredCourses];
  }

  const ActiveComponent = tabComponents[parseInt(activeTab, 10)];

  return (
    <>
      <CustomBreadcrumbs />
      <Flex justify="space-between" align="center" mt="lg">
        <ModuleTabs
          tabs={tabItems}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </Flex>
      <ActiveComponent mt="xl" />
    </>
  );
}

export default AcademicPage;
