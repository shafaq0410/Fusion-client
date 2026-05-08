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
import axios from "axios";
import {
  Fetch_Pending_Request,
  Update_Leave_Status,
} from "../../../routes/otheracademicRoutes/index";

function ApproveLeave() {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [status, setStatus] = useState([]);
  const [opened, setOpened] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const authToken = localStorage.getItem("authToken");

  const fetchPendingLeaves = async () => {
    try {
      const headers = {};

      if (authToken) {
        headers.Authorization = `Token ${authToken}`;
      }

      const response = await axios.get(Fetch_Pending_Request, {
        headers,
      });

      console.log("Pending Leaves Response:", response.data);
      setLeaveRequests(response.data);
      setStatus(
        response.data.map((leave) => ({
          approveCheck: leave.status === "approved",
          rejectCheck: leave.status === "rejected",
          submitted: leave.status !== "pending",
        })),
      );
    } catch (err) {
      console.error(
        "Error fetching pending leaves:",
        err.response?.data || err.message,
      );
      setFeedback({
        color: "red",
        message:
          "We could not load pending leave requests. Please refresh or try again shortly.",
      });
      setLeaveRequests([]);
    }
  };

  useEffect(() => {
    fetchPendingLeaves();
  }, []);

  const handleToggle = (index, stat) => {
    setStatus((prevStatus) =>
      prevStatus.map((item, i) => {
        if (i === index) {
          if (stat.type === "approve") {
            if (stat.value && item.rejectCheck) {
              return { ...item, approveCheck: true, rejectCheck: false };
            }
            return { ...item, approveCheck: stat.value, submitted: false };
          }
          if (stat.value && item.approveCheck) {
            return {
              ...item,
              approveCheck: false,
              rejectCheck: true,
              submitted: false,
            };
          }
          return { ...item, rejectCheck: stat.value, submitted: false };
        }
        return item;
      }),
    );
  };

  const handleViewForm = (index) => {
    setSelectedStudent(leaveRequests[index]);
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

    const approvedLeaves = leaveRequests.filter(
      (_, index) => status[index]?.approveCheck,
    );
    const rejectedLeaves = leaveRequests.filter(
      (_, index) => status[index]?.rejectCheck,
    );

    try {
      const headers = {};

      if (authToken) {
        headers.Authorization = `Token ${authToken}`;
      }

      const response = await axios.post(
        Update_Leave_Status,
        {
          approvedLeaves: approvedLeaves.map((leave) => leave.id),
          rejectedLeaves: rejectedLeaves.map((leave) => leave.id),
        },
        {
          headers,
        },
      );

      console.log("Status updated successfully:", response.data);
      setFeedback({
        color: "green",
        message: "Leave decisions were saved successfully.",
      });
      fetchPendingLeaves();
    } catch (error) {
      console.error(
        "Error updating leave status:",
        error.response?.data || error.message,
      );
      setFeedback({
        color: "red",
        message:
          error.response?.data?.error ||
          "We could not save the leave decisions. Please check your selections and try again.",
      });
    }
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
            gradient={{ from: "teal", to: "blue", deg: 45 }}
          >
            Leave Approvals Dashboard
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
                    Student Name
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
                {leaveRequests.map((item, index) => (
                  <tr key={item.id}>
                    <td style={{ textAlign: "center", fontWeight: 600 }}>
                      {item.roll_no}
                    </td>
                    <td style={{ textAlign: "center" }}>{item.student_name}</td>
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
                    <td
                      style={{
                        textAlign: "center",
                        textTransform: "capitalize",
                      }}
                    >
                      <Badge
                        color={
                          item.status === "approved"
                            ? "teal"
                            : item.status === "rejected"
                              ? "red"
                              : "yellow"
                        }
                        variant="dot"
                        size="lg"
                      >
                        {item.status}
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
        overlaycolor="rgba(0, 0, 0, 0.6)"
        overlayblur={3}
        size="lg"
      >
        {selectedStudent && (
          <div>
            <Text>
              <strong>Roll No:</strong> {selectedStudent.roll_no}
            </Text>
            <Text>
              <strong>Student Name:</strong> {selectedStudent.student_name}
            </Text>
            <Text>
              <strong>Date From:</strong> {selectedStudent.date_from}
            </Text>
            <Text>
              <strong>Date To:</strong> {selectedStudent.date_to}
            </Text>
            <Text>
              <strong>Leave Type:</strong> {selectedStudent.leave_type}
            </Text>
            <Text>
              <strong>Address:</strong> {selectedStudent.address || "-"}
            </Text>
            <Text>
              <strong>Purpose:</strong> {selectedStudent.purpose}
            </Text>
            <Text>
              <strong>HOD Credential:</strong>{" "}
              {selectedStudent.hod_credential || "-"}
            </Text>
            <Text>
              <strong>Mobile Number:</strong> {selectedStudent.mobile_number}
            </Text>
            <Text>
              <strong>Parents' Mobile Number:</strong>{" "}
              {selectedStudent.parents_mobile || "-"}
            </Text>
            <Text>
              <strong>Mobile During Leave:</strong>{" "}
              {selectedStudent.mobile_during_leave}
            </Text>
            <Text>
              <strong>Semester:</strong> {selectedStudent.semester || "-"}
            </Text>
            <Text>
              <strong>Academic Year:</strong>{" "}
              {selectedStudent.academic_year || "-"}
            </Text>
            <Text>
              <strong>Date of Application:</strong>{" "}
              {selectedStudent.date_of_application}
            </Text>
            <Text>
              <strong>Current Status:</strong> {selectedStudent.status}
            </Text>
            <Text>
              <strong>Attachment:</strong>{" "}
              {selectedStudent.related_document ? (
                <a
                  href={selectedStudent.related_document}
                  target="_blank"
                  rel="noreferrer"
                >
                  View document
                </a>
              ) : (
                "No file uploaded"
              )}
            </Text>
          </div>
        )}
      </Modal>
    </Container>
  );
}

export default ApproveLeave;
