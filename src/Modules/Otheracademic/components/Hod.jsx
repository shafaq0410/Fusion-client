import React, { useState, useEffect } from "react";
import {
  Table,
  Paper,
  Switch,
  Button,
  Modal,
  Text,
  Badge,
  Group,
  Container,
  Title,
  ScrollArea,
  Alert,
} from "@mantine/core";
import { useSelector } from "react-redux";
import axios from "axios";
import {
  DeptAdmin_Fetch,
  DeptAdmin_Update,
  HOD_Fetch,
  HOD_Update,
} from "../../../routes/otheracademicRoutes/index"; // Adjust API paths if needed

import { getModuleRole } from "../roleAccess"; // Import role normalizer

function ApproveAssistantship() {
  const rawRole = useSelector((state) => state.user.role);
  const role = getModuleRole(rawRole); // Normalize the role
  const isDeptAdmin = role === "admin";
  const [assistantshipRequests, setAssistantshipRequests] = useState([]);
  const [status, setStatus] = useState([]);
  const [opened, setOpened] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const authToken = localStorage.getItem("authToken");

  const fetchPendingAssistantships = async () => {
    try {
      console.log("Fetching pending assistantship requests...");
      const response = await axios.get(
        isDeptAdmin ? DeptAdmin_Fetch : HOD_Fetch,
        {
          headers: {
            Authorization: `Token ${authToken}`,
          },
        },
      );
      console.log("Response from server:", response.data);

      if (response.status === 200 && Array.isArray(response.data)) {
        setAssistantshipRequests(response.data);

        // Initialize status for each assistantship request
        const initialStatus = response.data.map(() => ({
          approveCheck: false,
          rejectCheck: false,
          submitted: false,
        }));
        setStatus(initialStatus);
      } else {
        console.error("Unexpected response structure:", response.data);
      }
    } catch (err) {
      console.error("Error fetching assistantship requests", err);
    }
  };

  useEffect(() => {
    fetchPendingAssistantships();
  }, []);

  const handleToggle = (index, stat) => {
    setStatus((prevStatus) =>
      prevStatus.map((item, i) => {
        if (i === index) {
          if (stat.type === "approve") {
            if (stat.value && item.rejectCheck) {
              return { ...item, approveCheck: true, rejectCheck: false };
            }
            return { ...item, approveCheck: stat.value };
          }
          if (stat.value && item.approveCheck) {
            return { ...item, approveCheck: false, rejectCheck: true };
          }
          return { ...item, rejectCheck: stat.value };
        }
        return item;
      }),
    );
  };

  const handleViewForm = (index) => {
    setSelectedStudent(assistantshipRequests[index]);
    setOpened(true);
  };

  const handleSubmit = async () => {
    const updatedStatus = status.map((entry) => {
      if (entry.approveCheck || entry.rejectCheck) {
        return { ...entry, submitted: true };
      }
      return entry;
    });

    setStatus(updatedStatus);

    const approvedRequests = assistantshipRequests.filter(
      (_, index) => status[index]?.approveCheck,
    );
    const rejectedRequests = assistantshipRequests.filter(
      (_, index) => status[index]?.rejectCheck,
    );

    try {
      const response = await axios.post(
        isDeptAdmin ? DeptAdmin_Update : HOD_Update,
        {
          approvedRequests: approvedRequests.map((request) => request.id), // Send only the ids
          rejectedRequests: rejectedRequests.map((request) => request.id), // Send only the ids
        },
        {
          headers: {
            Authorization: `Token ${authToken}`,
          },
        },
      );
      console.log("Status updated successfully:", response.data);
      setFeedback({
        color: "green",
        message: "Assistantship decisions were saved successfully.",
      });
    } catch (error) {
      console.error("Error updating assistantship status:", error);
      setFeedback({
        color: "red",
        message:
          error.response?.data?.error ||
          "We could not save assistantship decisions. Please check your permissions and try again.",
      });
    }

    fetchPendingAssistantships();
  };

  return (
    <Container size="xl" mt="xl">
      <Paper
        shadow="md"
        radius="lg"
        p="xl"
        withBorder
        className="responsive-table-container"
        style={{
          background: "linear-gradient(145deg, #ffffff 0%, #f7f9fc 100%)",
        }}
      >
        <div className="table-wrapper">
          <Title
            order={2}
            mb="lg"
            ta="center"
            variant="gradient"
            gradient={{ from: "indigo", to: "cyan", deg: 45 }}
          >
            {isDeptAdmin ? "Department Admin Dashboard" : "HOD Dashboard"}
          </Title>
          {feedback && (
            <Alert
              color={feedback.color}
              mb="md"
              onClose={() => setFeedback(null)}
              withCloseButton
            >
              {feedback.message}
            </Alert>
          )}
          <ScrollArea>
            <Table
              striped
              highlightOnHover
              verticalSpacing="md"
              horizontalSpacing="xl"
              className="status-table"
            >
              <thead>
                <tr>
                  <th
                    style={{
                      textAlign: "center",
                      color: "#495057",
                      borderBottom: "2px solid #e9ecef",
                    }}
                  >
                    Roll No
                  </th>
                  <th
                    style={{
                      textAlign: "center",
                      color: "#495057",
                      borderBottom: "2px solid #e9ecef",
                    }}
                  >
                    Decision
                  </th>
                  <th
                    style={{
                      textAlign: "center",
                      color: "#495057",
                      borderBottom: "2px solid #e9ecef",
                    }}
                  >
                    Form Details
                  </th>
                  <th
                    style={{
                      textAlign: "center",
                      color: "#495057",
                      borderBottom: "2px solid #e9ecef",
                    }}
                  >
                    Current Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {assistantshipRequests.map((item, index) => (
                  <tr key={index}>
                    <td style={{ textAlign: "center", fontWeight: 600 }}>
                      {item.roll_no}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      {!status[index]?.submitted ? (
                        <Group position="center" spacing="md">
                          <Switch
                            color="teal"
                            labelPosition="left"
                            label="Approve"
                            checked={status[index]?.approveCheck}
                            onChange={(event) =>
                              handleToggle(index, {
                                type: "approve",
                                value: event.currentTarget.checked,
                              })
                            }
                          />
                          <Switch
                            color="red"
                            labelPosition="right"
                            label="Reject"
                            checked={status[index]?.rejectCheck}
                            onChange={(event) =>
                              handleToggle(index, {
                                type: "reject",
                                value: event.currentTarget.checked,
                              })
                            }
                          />
                        </Group>
                      ) : (
                        <Badge
                          color={
                            status[index]?.approveCheck
                              ? "teal"
                              : status[index]?.rejectCheck
                                ? "red"
                                : "gray"
                          }
                          variant="light"
                          size="lg"
                        >
                          {status[index]?.approveCheck
                            ? "Approved"
                            : status[index]?.rejectCheck
                              ? "Rejected"
                              : ""}
                        </Badge>
                      )}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <Button
                        variant="subtle"
                        color="indigo"
                        onClick={() => handleViewForm(index)}
                        compact
                      >
                        View Details
                      </Button>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <Badge
                        color={
                          status[index]?.approveCheck
                            ? "teal"
                            : status[index]?.rejectCheck
                              ? "red"
                              : "yellow"
                        }
                        variant="dot"
                        size="lg"
                      >
                        {status[index]?.approveCheck
                          ? "Approved"
                          : status[index]?.rejectCheck
                            ? "Rejected"
                            : "Pending"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
        </div>
        <Group position="center" mt="xl">
          <Button
            size="md"
            radius="md"
            color="indigo"
            onClick={handleSubmit}
            transition="pop"
          >
            Submit Decisions
          </Button>
        </Group>
      </Paper>

      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        title={<Text style={{ fontSize: "25px" }}>Student Form Details</Text>}
        centered
        overlayColor="rgba(0, 0, 0, 0.6)"
        overlayBlur={3}
        size="lg"
      >
        {selectedStudent && (
          <div>
            <Text>
              <strong>Student Name:</strong> {selectedStudent.student_name}
            </Text>
            <Text>
              <strong>Discipline:</strong> {selectedStudent.discipline}
            </Text>
            <Text>
              <strong>Date From:</strong> {selectedStudent.dateFrom}
            </Text>
            <Text>
              <strong>Date To:</strong> {selectedStudent.dateTo}
            </Text>
            <Text>
              <strong>TA Supervisor:</strong> {selectedStudent.ta_supervisor}
            </Text>
            <Text>
              <strong>Thesis Supervisor:</strong>{" "}
              {selectedStudent.thesis_supervisor}
            </Text>
            <Text>
              <strong>Applicability:</strong> {selectedStudent.applicability}
            </Text>
          </div>
        )}
      </Modal>
    </Container>
  );
}

export default ApproveAssistantship;
