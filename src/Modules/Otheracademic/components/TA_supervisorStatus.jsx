import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Alert,
  Badge,
  Button,
  Card,
  Group,
  Loader,
  Paper,
  ScrollArea,
  Stack,
  Table,
  Text,
  TextInput,
} from "@mantine/core";
import axios from "axios";
import {
  Assistantship_Claim_Review_Base,
  Assistantship_Claim_Verify_Base,
  Assistantship_Claim_Withdraw_Base,
  Get_Assistantship_Status,
} from "../../../routes/otheracademicRoutes/index";

function AssistantshipStatus() {
  const roll = useSelector((state) => state.user.roll_no);
  const name = useSelector((state) => state.user.username);
  const authToken = localStorage.getItem("authToken");

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [withdrawReasonById, setWithdrawReasonById] = useState({});

  const getStatusColor = (value) => {
    const normalized = (value || "").toLowerCase();
    if (normalized === "verified") return "teal";
    if (normalized === "disbursed") return "green";
    if (normalized === "approved") return "blue";
    if (normalized === "rejected") return "red";
    if (normalized === "withdrawn") return "gray";
    return "yellow";
  };

  const fetchAssistantshipStatus = async () => {
    try {
      const response = await axios.post(
        Get_Assistantship_Status,
        { username: name },
        { headers: { Authorization: `Token ${authToken}` } },
      );
      setData(response.data.reverse());
    } catch (err) {
      setError("Failed to fetch Assistantship requests. Please try again.");
      console.error("Error fetching assistantship status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!roll || !name || !authToken) {
      setError(
        "Please log in with a student account to view assistantship status.",
      );
      setLoading(false);
      return;
    }
    fetchAssistantshipStatus();
  }, [roll, name, authToken]);

  const handleClaimAction = async (claimId, action, payload = {}) => {
    try {
      setActionLoadingId(claimId);
      setError("");
      let url = "";
      if (action === "review") {
        url = `${Assistantship_Claim_Review_Base}/${claimId}/review/`;
      } else if (action === "withdraw") {
        url = `${Assistantship_Claim_Withdraw_Base}/${claimId}/withdraw/`;
      } else if (action === "verify") {
        url = `${Assistantship_Claim_Verify_Base}/${claimId}/verify/`;
      }

      await axios.post(url, payload, {
        headers: { Authorization: `Token ${authToken}` },
      });
      await fetchAssistantshipStatus();
    } catch (err) {
      const errorMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Unable to perform action. Please try again.";
      setError(errorMessage);
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading)
    return (
      <Group justify="center" py="xl">
        <Loader color="blue" size="lg" />
      </Group>
    );

  return (
    <Stack gap="lg">
      <Card
        withBorder
        radius="lg"
        padding="lg"
        style={{
          background: "linear-gradient(135deg, #ffffff 0%, #f9fbff 100%)",
          borderColor: "#d7e3f4",
        }}
      >
        <Stack gap="xs">
          <Text fw={700} size="xl" c="#1d3557">
            Assistantship Status
          </Text>
          <Text c="dimmed" size="sm">
            Track each review stage, see the current claim status, and take the
            final student actions when they become available.
          </Text>
        </Stack>
      </Card>

      {error && <Alert color="red">{error}</Alert>}

      {data.length === 0 ? (
        <Card withBorder radius="lg" padding="xl">
          <Stack gap="xs" align="center">
            <Text fw={600} size="lg">
              No assistantship claims yet
            </Text>
            <Text c="dimmed" size="sm" ta="center">
              Submit the assistantship form first. Your review progress and
              available actions will appear here.
            </Text>
          </Stack>
        </Card>
      ) : (
        <Paper
          withBorder
          radius="lg"
          p="md"
          style={{ borderColor: "#d7e3f4", overflow: "hidden" }}
        >
          <ScrollArea>
            <Table
              striped
              highlightOnHover
              verticalSpacing="md"
              horizontalSpacing="lg"
              withTableBorder={false}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th style={{ color: "#495057" }}>Date Applied</Table.Th>
                  <Table.Th style={{ color: "#495057" }}>Supervisor</Table.Th>
                  <Table.Th style={{ color: "#495057" }}>
                    Department Admin
                  </Table.Th>
                  <Table.Th style={{ color: "#495057" }}>HoD</Table.Th>
                  <Table.Th style={{ color: "#495057" }}>
                    Academic Admin
                  </Table.Th>
                  <Table.Th style={{ color: "#495057" }}>
                    Overall Status
                  </Table.Th>
                  <Table.Th style={{ color: "#495057" }}>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.map((item) => (
                  <Table.Tr key={item.id}>
                    <Table.Td>
                      <Text fw={500}>{item.dateApplied || "N/A"}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        variant="light"
                        color={getStatusColor(item.approvalStages.Supervisor)}
                      >
                        {item.approvalStages.Supervisor}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        variant="light"
                        color={getStatusColor(
                          item.approvalStages.Department_Admin,
                        )}
                      >
                        {item.approvalStages.Department_Admin}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        variant="light"
                        color={getStatusColor(item.approvalStages.HOD)}
                      >
                        {item.approvalStages.HOD}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        variant="light"
                        color={getStatusColor(
                          item.approvalStages.Academic_Admin,
                        )}
                      >
                        {item.approvalStages.Academic_Admin}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={getStatusColor(item.status)} size="lg">
                        {item.status}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Stack gap="xs">
                        <Group gap="xs" wrap="wrap">
                          <Button
                            size="xs"
                            radius="xl"
                            variant={item.studentReviewed ? "light" : "outline"}
                            disabled={
                              actionLoadingId === item.id ||
                              item.studentReviewed
                            }
                            onClick={() => handleClaimAction(item.id, "review")}
                          >
                            {item.studentReviewed ? "Reviewed" : "Review"}
                          </Button>
                          <Button
                            size="xs"
                            radius="xl"
                            color="red"
                            variant="outline"
                            disabled={
                              actionLoadingId === item.id || !item.canWithdraw
                            }
                            onClick={() =>
                              handleClaimAction(item.id, "withdraw", {
                                reason: withdrawReasonById[item.id] || "",
                              })
                            }
                          >
                            Withdraw
                          </Button>
                          <Button
                            size="xs"
                            radius="xl"
                            color="green"
                            variant={item.studentVerified ? "light" : "outline"}
                            disabled={
                              actionLoadingId === item.id || !item.canVerify
                            }
                            onClick={() => handleClaimAction(item.id, "verify")}
                          >
                            {item.studentVerified ? "Verified" : "Verify"}
                          </Button>
                        </Group>
                        {item.canWithdraw && (
                          <TextInput
                            size="xs"
                            radius="md"
                            placeholder="Withdraw reason (optional)"
                            value={withdrawReasonById[item.id] || ""}
                            onChange={(event) =>
                              setWithdrawReasonById((prev) => ({
                                ...prev,
                                [item.id]: event.currentTarget.value,
                              }))
                            }
                          />
                        )}
                      </Stack>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>
      )}
    </Stack>
  );
}

export default AssistantshipStatus;
