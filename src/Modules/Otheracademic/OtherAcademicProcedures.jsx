import { CaretCircleLeft, CaretCircleRight } from "@phosphor-icons/react";
import { Tabs, Button, Card, Flex, Text } from "@mantine/core";
import { useState, useRef } from "react";
import { useSelector } from "react-redux";
import { useMediaQuery } from "@mantine/hooks";
import classes from "../Dashboard/Dashboard.module.css";
import CustomBreadcrumbs from "../../components/Breadcrumbs";
import LeaveFeature from "./LeaveFeature";
import AssistantshipFeature from "./AssistantshipFeature";
import SeminarFeature from "./SeminarFeature";
import BonafideFeature from "./BonafideFeature";
import NoDuesFeature from "./NoDuesFeature";
import PGAssignmentFeature from "./PGAssignmentFeature";
import HistoryFeature from "./HistoryFeature";
import {
  ASSISTANTSHIP_REVIEWER_ROLES,
  BONAFIDE_REVIEWER_ROLES,
  LEAVE_REVIEWER_ROLES,
  NO_DUES_REVIEWER_ROLES,
  PG_ASSIGNMENT_REVIEWER_ROLES,
  SEMINAR_REVIEWER_ROLES,
  getModuleRole,
  isStudentRole,
} from "./roleAccess";

function OtherAcadProcedures() {
  const tabsListRef = useRef(null);
  const [activeTab, setActiveTab] = useState("0");
  const role = useSelector((state) => state.user.role);
  const moduleRole = getModuleRole(role);
  const isPgStudent = useSelector((state) => state.user.is_pg_student);

  const allTabItems = [
    { title: "Leave", component: <LeaveFeature /> },
    { title: "Assistantship", component: <AssistantshipFeature /> },
    { title: "Seminar", component: <SeminarFeature /> },
    { title: "Bonafide", component: <BonafideFeature /> },
    { title: "TA / Supervisor", component: <PGAssignmentFeature /> },
    { title: "No Dues", component: <NoDuesFeature /> },
    { title: "History", component: <HistoryFeature /> },
  ];
  let filteredTabItems = [];
  if (isStudentRole(role)) {
    filteredTabItems = allTabItems.filter((item) => {
      if (item.title === "TA / Supervisor") {
        return false;
      }
      if (["Assistantship", "Seminar"].includes(item.title)) {
        return isPgStudent;
      }
      return true;
    });
  } else {
    filteredTabItems = allTabItems.filter((item) => {
      if (item.title === "Leave") return LEAVE_REVIEWER_ROLES.has(moduleRole);
      if (item.title === "Assistantship")
        return ASSISTANTSHIP_REVIEWER_ROLES.has(moduleRole);
      if (item.title === "Seminar")
        return SEMINAR_REVIEWER_ROLES.has(moduleRole);
      if (item.title === "Bonafide")
        return BONAFIDE_REVIEWER_ROLES.has(moduleRole);
      if (item.title === "TA / Supervisor")
        return PG_ASSIGNMENT_REVIEWER_ROLES.has(moduleRole);
      if (item.title === "No Dues")
        return NO_DUES_REVIEWER_ROLES.has(moduleRole);
      if (item.title === "History") return true;
      return false;
    });
  }

  const handleTabChange = (direction) => {
    const newIndex =
      direction === "next"
        ? Math.min(+activeTab + 1, filteredTabItems.length - 1)
        : Math.max(+activeTab - 1, 0);
    setActiveTab(String(newIndex));
    tabsListRef.current.scrollBy({
      left: direction === "next" ? 50 : -50,
      behavior: "smooth",
    });
  };

  const isAboveXs = useMediaQuery("(min-width: 530px)");

  return (
    <>
      <CustomBreadcrumbs />
      <Flex justify="space-between" align="center" mt="lg">
        <Card
          withBorder
          radius="lg"
          padding="sm"
          ml={{ md: "lg" }}
          style={{
            width: isAboveXs ? "fit-content" : "100%",
            maxWidth: "100%",
            background: "linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)",
            borderColor: "#d7e3f4",
            boxShadow: "0 10px 30px rgba(31, 78, 121, 0.08)",
          }}
        >
          <Flex
            style={{ width: isAboveXs ? "" : "100%" }}
            justify="flex-start"
            align="center"
            gap={{ base: "0.5rem", md: "0.75rem" }}
          >
            <Button
              onClick={() => handleTabChange("prev")}
              variant="subtle"
              color="blue"
              radius="xl"
              px={8}
            >
              <CaretCircleLeft
                className={classes.fusionCaretCircleIcon}
                weight="light"
              />
            </Button>
            <div className={classes.fusionTabsContainer} ref={tabsListRef}>
              <Tabs value={activeTab} onChange={setActiveTab}>
                <Tabs.List
                  style={{
                    display: "flex",
                    flexWrap: "nowrap",
                    borderBottom: "none",
                    gap: "6px",
                  }}
                >
                  {filteredTabItems.map((item, index) => (
                    <Tabs.Tab
                      value={`${index}`}
                      key={index}
                      className={
                        activeTab === `${index}`
                          ? classes.fusionActiveRecentTab
                          : ""
                      }
                      style={{
                        borderRadius: "999px",
                        fontWeight: 600,
                        minHeight: "42px",
                      }}
                    >
                      <Flex gap="4px">
                        <Text>{item.title}</Text>
                      </Flex>
                    </Tabs.Tab>
                  ))}
                </Tabs.List>
              </Tabs>
            </div>

            <Button
              onClick={() => handleTabChange("next")}
              variant="subtle"
              color="blue"
              radius="xl"
              px={8}
            >
              <CaretCircleRight
                className={classes.fusionCaretCircleIcon}
                weight="light"
              />
            </Button>
          </Flex>
        </Card>
      </Flex>

      <div
        style={{
          background: "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
          padding: "24px",
          borderRadius: "20px",
          marginTop: isAboveXs ? "20px" : "0px",
          marginLeft: isAboveXs ? "25px" : "0px",
          border: "1px solid #d7e3f4",
          boxShadow: "0 16px 40px rgba(31, 78, 121, 0.08)",
        }}
      >
        {filteredTabItems[+activeTab]?.component}
      </div>
    </>
  );
}

export default OtherAcadProcedures;
