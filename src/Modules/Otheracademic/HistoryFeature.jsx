import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Card,
  Group,
  Loader,
  ScrollArea,
  SegmentedControl,
  Stack,
  Table,
  Text,
} from "@mantine/core";
import axios from "axios";
import PropTypes from "prop-types";
import { Workflow_History } from "../../routes/otheracademicRoutes";

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function titleCase(value) {
  return (value || "-")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function statusColor(status) {
  const value = (status || "").toLowerCase();
  if (["approved", "active", "verified", "evaluated"].includes(value))
    return "green";
  if (["rejected", "withdrawn"].includes(value)) return "red";
  if (["in_progress", "scheduled", "completed"].includes(value)) return "blue";
  return "yellow";
}

function buildWorkflowOptions(items) {
  const workflows = Array.from(
    new Map(
      items.map((item) => [
        item.workflow_type,
        {
          value: item.workflow_type,
          label: item.workflow_label,
        },
      ]),
    ).values(),
  );

  return [{ value: "all", label: "All" }, ...workflows];
}

function HistoryTable({ items, emptyMessage, includeActor }) {
  if (!items.length) {
    return <Alert color="blue">{emptyMessage}</Alert>;
  }

  return (
    <ScrollArea>
      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Request</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>{includeActor ? "Student" : "Updated By"}</Table.Th>
            <Table.Th>When</Table.Th>
            <Table.Th>Remarks</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {items.map((item) => (
            <Table.Tr key={item.key}>
              <Table.Td>
                <Stack gap={2}>
                  <Text fw={600}>{item.title}</Text>
                  <Text size="xs" c="dimmed">
                    {item.workflow_label} #{item.entity_id}
                  </Text>
                </Stack>
              </Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <Badge color={statusColor(item.status)} variant="light">
                    {titleCase(item.status)}
                  </Badge>
                  {item.action_label ? (
                    <Text size="xs" c="dimmed">
                      {item.action_label}
                    </Text>
                  ) : null}
                </Group>
              </Table.Td>
              <Table.Td>
                <Stack gap={2}>
                  <Text>
                    {includeActor
                      ? item.student_name || "-"
                      : item.actor_name || "-"}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {includeActor
                      ? item.student_roll_no || item.student_username || "-"
                      : item.student_name || "-"}
                  </Text>
                </Stack>
              </Table.Td>
              <Table.Td>{formatDateTime(item.timestamp)}</Table.Td>
              <Table.Td>
                <Text size="sm">{item.remarks || "-"}</Text>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </ScrollArea>
  );
}

HistoryTable.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
  emptyMessage: PropTypes.string.isRequired,
  includeActor: PropTypes.bool.isRequired,
};

function HistoryFeature() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyData, setHistoryData] = useState({
    role: "",
    request_history: [],
    decision_history: [],
    request_count: 0,
    decision_count: 0,
  });
  const [view, setView] = useState("requests");
  const [requestWorkflow, setRequestWorkflow] = useState("all");
  const [decisionWorkflow, setDecisionWorkflow] = useState("all");

  const authToken = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axios.get(Workflow_History, {
          headers: { Authorization: `Token ${authToken}` },
        });
        const payload = response.data?.data || {};
        setHistoryData({
          role: payload.role || "",
          request_history: payload.request_history || [],
          decision_history: payload.decision_history || [],
          request_count: payload.request_count || 0,
          decision_count: payload.decision_count || 0,
        });
        if (
          (payload.request_history || []).length === 0 &&
          (payload.decision_history || []).length > 0
        ) {
          setView("decisions");
        }
      } catch (fetchError) {
        setError(
          fetchError?.response?.data?.error ||
            "Failed to load workflow history.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [authToken]);

  const controls = useMemo(() => {
    const entries = [];
    if (
      historyData.request_history.length > 0 ||
      historyData.role === "student"
    ) {
      entries.push({
        label: `Requests (${historyData.request_count})`,
        value: "requests",
      });
    }
    if (
      historyData.decision_history.length > 0 ||
      historyData.role !== "student"
    ) {
      entries.push({
        label: `Decisions (${historyData.decision_count})`,
        value: "decisions",
      });
    }
    return entries;
  }, [historyData]);

  const requestWorkflowOptions = useMemo(
    () => buildWorkflowOptions(historyData.request_history),
    [historyData.request_history],
  );

  const decisionWorkflowOptions = useMemo(
    () => buildWorkflowOptions(historyData.decision_history),
    [historyData.decision_history],
  );

  const visibleRequestHistory = useMemo(() => {
    if (requestWorkflow === "all") return historyData.request_history;
    return historyData.request_history.filter(
      (item) => item.workflow_type === requestWorkflow,
    );
  }, [historyData.request_history, requestWorkflow]);

  const visibleDecisionHistory = useMemo(() => {
    if (decisionWorkflow === "all") return historyData.decision_history;
    return historyData.decision_history.filter(
      (item) => item.workflow_type === decisionWorkflow,
    );
  }, [decisionWorkflow, historyData.decision_history]);

  if (loading) {
    return (
      <Group justify="center" py="xl">
        <Loader />
      </Group>
    );
  }

  return (
    <Card withBorder radius="md" padding="lg">
      <Stack gap="lg">
        <div>
          <Text fw={700} size="lg">
            Workflow History
          </Text>
          <Text c="dimmed" size="sm">
            Students can track requests submitted across Other Academic
            workflows, and reviewers can revisit their approvals and rejections.
          </Text>
        </div>

        {error ? <Alert color="red">{error}</Alert> : null}

        {!error && controls.length > 1 ? (
          <SegmentedControl value={view} onChange={setView} data={controls} />
        ) : null}

        {!error && view === "requests" ? (
          <Stack gap="md">
            {requestWorkflowOptions.length > 1 ? (
              <SegmentedControl
                value={requestWorkflow}
                onChange={setRequestWorkflow}
                data={requestWorkflowOptions}
              />
            ) : null}
            <HistoryTable
              items={visibleRequestHistory}
              emptyMessage="No request history found for this workflow yet."
              includeActor={false}
            />
          </Stack>
        ) : null}

        {!error && view === "decisions" ? (
          <Stack gap="md">
            {decisionWorkflowOptions.length > 1 ? (
              <SegmentedControl
                value={decisionWorkflow}
                onChange={setDecisionWorkflow}
                data={decisionWorkflowOptions}
              />
            ) : null}
            <HistoryTable
              items={visibleDecisionHistory}
              emptyMessage="No approval or rejection history found for this workflow yet."
              includeActor
            />
          </Stack>
        ) : null}
      </Stack>
    </Card>
  );
}

export default HistoryFeature;
