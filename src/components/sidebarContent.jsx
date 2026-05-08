import {
  Flex,
  Stack,
  Button,
  ScrollArea,
  Divider,
  Tooltip,
} from "@mantine/core";
import {
  House as HomeIcon,
  Certificate as OtherAcademicIcon,
  Question as HelpIcon,
  User as ProfileIcon,
  Gear as SettingsIcon,
  CaretRight,
  CaretLeft,
} from "@phosphor-icons/react";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import IIITLOGO from "../assets/IIITJ_logo.webp";
import { setCurrentModule } from "../redux/moduleslice";

function SidebarContent({ isCollapsed, toggleSidebar }) {
  const role = useSelector((state) => state.user.role);

  const deployedModules = [
    "complaint_management",
    "fts",
    "home",
    "mess_management",
    "visitor_hostel",
    "hostel_management",
    "department",
    "gymkhana",
    "iwd",
    "phc",
    "spacs",
    "placement_cell",
    "purchase_and_store",
    "rspc",
    "inventory_management",
    "program_and_curriculum",
    "course_registration",
    "examinations",
    "other_academics",
    "hr",
    "course_management",
    "patent_management",
  ];

  const Modules = [
    {
      label: "Home",
      id: "home",
      icon: <HomeIcon size={18} />,
      url: "/dashboard",
    },
    {
      label: "Other Academic Procedure",
      id: "other_academics",
      icon: <OtherAcademicIcon size={18} />,
      url: "/otherAcadProcedures",
    },
  ];

  const otherItems = [
    {
      label: "Profile",
      id: "profile",
      icon: <ProfileIcon size={18} />,
      url: role === "student" ? "/profile" : "/facultyprofessionalprofile",
    },
    { label: "Settings", icon: <SettingsIcon size={18} /> },
    { label: "Help", icon: <HelpIcon size={18} /> },
  ];

  const dispatch = useDispatch();
  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filteredModules, setFilteredModules] = useState([]);
  const accessibleModules = useSelector(
    (state) => state.user.currentAccessibleModules,
  );
  const navigate = useNavigate();

  useEffect(() => {
    const filterModules = Modules.filter(
      (module) =>
        accessibleModules[module.id] ||
        module.id === "home" ||
        deployedModules.includes(module.id),
    );
    setFilteredModules(filterModules);
  }, [accessibleModules]);

  const handleModuleClick = (item) => {
    let path = item.url;

    // HealthCare Center icon clicked navigation
    if (item.id === "phc") {
      if (role === "Compounder") {
        path = "/healthcenter/compounder/patient-log";
      } else if (role === "student" || role === "Professor") {
        path = "/healthcenter/student/history";
      }
    }

    const applicantRoles = [
      "student",
      "alumini",
      "Professor",
      "Associate Professor",
      "Assistant Professor",
      "Research Engineer",
      "HOD (CSE)",
      "HOD (ECE)",
      "HOD (ME)",
      "HOD (NS)",
      "HOD (Design)",
      "HOD (Liberal Arts)",
      "Dean Academic",
      "dean_s",
      "dean_rspc",
      "Dean (P&D)",
      "Dean (R&D)",
    ];

    if (item.id === "patent_management") {
      if (role === "Director") {
        path = "/patent/director";
      } else if (role === "PCC Admin") {
        path = "/patent/pccAdmin";
      } else if (applicantRoles.includes(role)) {
        path = "/patent/applicant";
      }
    }

    setSelected(item.label);
    toggleSidebar();
    dispatch(setCurrentModule(item.label));
    navigate(path);
  };

  return (
    <>
      <Flex
        gap={32}
        align="center"
        h={64}
        justify="center"
        w={{ xxs: "300px" }}
      >
        {!isCollapsed && (
          <img src={IIITLOGO} alt="IIIT Logo" style={{ maxWidth: "150px" }} />
        )}

        <Flex
          onClick={toggleSidebar}
          onMouseEnter={() => setHover("toggle")}
          onMouseLeave={() => setHover(null)}
          bg={hover === "toggle" ? "#e9ecef" : ""}
          style={{ borderRadius: "6px" }}
          justify="center"
          p="4px"
        >
          {isCollapsed ? <CaretRight size={24} /> : <CaretLeft size={24} />}
        </Flex>
      </Flex>

      <Stack
        h="90%"
        justify="space-around"
        onMouseEnter={() => toggleSidebar()}
        onMouseLeave={() => !isCollapsed && toggleSidebar()}
      >
        <ScrollArea mah={600} type={!isCollapsed && "always"} scrollbars="y">
          <Stack spacing="xs" mt="16px" align="flex-start" gap="4px">
            {filteredModules.map((item) => (
              <Tooltip
                key={item.label}
                label={isCollapsed && item.label}
                position="right"
                offset={-16}
                withArrow={isCollapsed && true}
                p={!isCollapsed && 0}
              >
                <Button
                  key={item.label}
                  disabled={!deployedModules.includes(item.id)}
                  variant={
                    hover === item.label
                      ? "subtle"
                      : selected === item.label
                        ? "outline"
                        : "transparent"
                  }
                  leftSection={item.icon}
                  style={{ display: "flex", justifyContent: "flex-start" }}
                  w="90%"
                  color={
                    hover === item.label || selected === item.label
                      ? "blue"
                      : "#535455"
                  }
                  onMouseEnter={() => setHover(item.label)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => handleModuleClick(item)}
                >
                  {!isCollapsed && item.label}
                </Button>
              </Tooltip>
            ))}
          </Stack>
        </ScrollArea>
        <Divider
          my="sm"
          label={!isCollapsed && "Miscellaneous"}
          labelPosition="center"
        />
        <Stack spacing="xs" mt="2px" align="flex-start" gap={4}>
          {otherItems.map((item) => (
            <Button
              key={item.label}
              variant="transparent"
              leftSection={item.icon}
              style={{ justifyContent: "flex-start" }}
              color={
                hover === item.label || selected === item.label
                  ? "blue"
                  : "#535455"
              }
              onMouseEnter={() => setHover(item.label)}
              onMouseLeave={() => setHover(null)}
              onClick={() => handleModuleClick(item)}
            >
              {!isCollapsed && item.label}
            </Button>
          ))}
        </Stack>
      </Stack>
    </>
  );
}

SidebarContent.propTypes = {
  isCollapsed: PropTypes.bool.isRequired,
  toggleSidebar: PropTypes.func.isRequired,
};

export default SidebarContent;
