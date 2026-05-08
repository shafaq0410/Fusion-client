import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Table, Paper, Button, Alert } from "@mantine/core";
import axios from "axios";
import {
  Get_Leave_Requests,
  Leave_Request_Withdraw_Base,
} from "../../../routes/otheracademicRoutes/index";

function LeaveStatus() {
  const roll = useSelector((state) => state.user.roll_no);
  const authToken = localStorage.getItem("authToken");
  const storedRoll = localStorage.getItem("leaveRollNo");
  const [data, setData] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fetchLeaveRequests = async () => {
    try {
      const headers = {};
      const effectiveRoll = roll || storedRoll;

      if (authToken) {
        headers.Authorization = `Token ${authToken}`;
      }

      const response = await axios.get(Get_Leave_Requests, {
        headers,
        params: effectiveRoll ? { roll_no: effectiveRoll } : {},
      });

      setData(response.data);
    } catch (error) {
      console.error("Error fetching leave requests!", error);
      setData([]);
    }
  };

  useEffect(() => {
    fetchLeaveRequests();
  }, [authToken, roll, storedRoll]);

  const getStatusColor = (statusValue) => {
    if (statusValue === "approved") {
      return "green";
    }
    if (statusValue === "rejected") {
      return "red";
    }
    return "orange";
  };

  const handleWithdraw = async (leaveId) => {
    if (!authToken) {
      setFeedback({
        color: "red",
        message: "Please log in again before withdrawing a leave request.",
      });
      return;
    }

    try {
      setActionLoadingId(leaveId);
      await axios.post(
        `${Leave_Request_Withdraw_Base}/${leaveId}/withdraw/`,
        {},
        { headers: { Authorization: `Token ${authToken}` } },
      );
      await fetchLeaveRequests();
      setFeedback({
        color: "green",
        message: "Your leave request was withdrawn successfully.",
      });
    } catch (error) {
      const msg =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "Failed to withdraw leave request.";
      setFeedback({ color: "red", message: msg });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <Paper className="responsive-table-container">
      <div className="table-wrapper" style={{ marginTop: "50px" }}>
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
        <Table striped highlightOnHover className="status-table">
          <thead>
            <tr>
              <th
                style={{
                  borderRight: "1px solid white",
                  borderLeft: "1px solid black",
                  textAlign: "center",
                }}
              >
                Leave Type
              </th>
              <th
                style={{ borderRight: "1px solid white", textAlign: "center" }}
              >
                Date From
              </th>
              <th
                style={{ borderRight: "1px solid white", textAlign: "center" }}
              >
                Date To
              </th>
              <th
                style={{ borderRight: "1px solid black", textAlign: "center" }}
              >
                Status
              </th>
              <th
                style={{ borderRight: "1px solid black", textAlign: "center" }}
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <td style={{ border: "1px solid black" }}>{item.leave_type}</td>
                <td style={{ border: "1px solid black" }}>{item.date_from}</td>
                <td style={{ border: "1px solid black" }}>{item.date_to}</td>
                <td
                  style={{
                    color: getStatusColor(item.status),
                    border: "1px solid black",
                    textTransform: "capitalize",
                  }}
                >
                  {item.status}
                </td>
                <td style={{ border: "1px solid black", textAlign: "center" }}>
                  <Button
                    size="xs"
                    color="red"
                    variant="outline"
                    disabled={
                      item.status !== "pending" || actionLoadingId === item.id
                    }
                    loading={actionLoadingId === item.id}
                    onClick={() => handleWithdraw(item.id)}
                  >
                    Withdraw
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Paper>
  );
}

export default LeaveStatus;
