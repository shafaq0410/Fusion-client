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
} from "@mantine/core";
import axios from "axios";
import {
  Fetch_Pending_Request_Thesis,
  Update_Leave_Status_Thesis,
} from "../../../routes/otheracademicRoutes/index";

function ApproveLeaveThesis() {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [status, setStatus] = useState([]);
  const [opened, setOpened] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  // const [loading,setLoading]=useState()
  // const [error,setError]=useState()

  const authToken = localStorage.getItem("authToken");

  const fetchPendingLeaves = async () => {
    try {
      const response = await axios.get(Fetch_Pending_Request_Thesis, {
        headers: {
          Authorization: `Token ${authToken}`,
        },
      });

      // console.log(response);

      setLeaveRequests(response.data);
      // Initialize status for each leave request
      const initialStatus = response.data.map(() => ({
        approveCheck: false,
        rejectCheck: false,
        submitted: false,
      }));
      setStatus(initialStatus);

      // setLoading(false);
    } catch (err) {
      // setError("Error fetching leave requests");
      // setLoading(false);
      console.log(err);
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

    console.log("Approved Leaves:", approvedLeaves);
    console.log("Rejected Leaves:", rejectedLeaves);

    // Submit data to the server if required
    try {
      const response = await axios.post(
        Update_Leave_Status_Thesis,
        {
          approvedLeaves: approvedLeaves.map((leave) => leave.id), // Sending only the ids
          rejectedLeaves: rejectedLeaves.map((leave) => leave.id), // Sending only the ids
        },
        {
          headers: {
            Authorization: `Token ${authToken}`,
          },
        },
      );
      console.log("Status updated successfully:", response.data);
    } catch (error) {
      console.error("Error updating leave status:", error);
    }

    fetchPendingLeaves();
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
            Thesis Supervisor Dashboard
          </Title>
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
                  <tr key={index}>
                    <td style={{ textAlign: "center", fontWeight: 600 }}>
                      {item.rollNo}
                    </td>
                    <td style={{ textAlign: "center" }}>{item.name}</td>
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
        overlaycolor="rgba(0, 0, 0, 0.6)"
        overlayblur={3}
        size="lg"
      >
        {selectedStudent && (
          <div>
            <Text>
              <strong>Date From:</strong> {selectedStudent.details.dateFrom}
            </Text>
            <Text>
              <strong>Date To:</strong> {selectedStudent.details.dateTo}
            </Text>
            <Text>
              <strong>Leave Type:</strong> {selectedStudent.details.leaveType}
            </Text>
            <Text>
              <strong>Address:</strong> {selectedStudent.details.address}
            </Text>
            <Text>
              <strong>Purpose:</strong> {selectedStudent.details.purpose}
            </Text>
            <Text>
              <strong>HOD Credential:</strong>{" "}
              {selectedStudent.details.hodCredential}
            </Text>
            <Text>
              <strong>Mobile Number:</strong>{" "}
              {selectedStudent.details.mobileNumber}
            </Text>
            <Text>
              <strong>Parents' Mobile Number:</strong>{" "}
              {selectedStudent.details.parentsMobile}
            </Text>
            <Text>
              <strong>Mobile During Leave:</strong>{" "}
              {selectedStudent.details.mobileDuringLeave}
            </Text>
            <Text>
              <strong>Semester:</strong> {selectedStudent.details.semester}
            </Text>
            <Text>
              <strong>Academic Year:</strong>{" "}
              {selectedStudent.details.academicYear}
            </Text>
            <Text>
              <strong>Date of Application:</strong>{" "}
              {selectedStudent.details.dateOfApplication}
            </Text>
          </div>
        )}
      </Modal>
    </Container>
  );
}

export default ApproveLeaveThesis;
