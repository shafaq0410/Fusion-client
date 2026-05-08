import { useEffect, useState } from "react";
import axios from "axios";
import {
  Badge,
  Button,
  Card,
  Group,
  Alert,
  Loader,
  NumberInput,
  Select,
  Table,
  Text,
  TextInput,
  Textarea,
  Title,
} from "@mantine/core";
import { useSelector } from "react-redux";
import {
  Get_NoDues_Requests,
  Get_NoDues_Summary,
  NoDues_Download_File_Base,
  NoDues_Entry_Management,
  NoDues_Request_Action_Base,
  NoDues_Upload_File_Base,
  Submit_NoDues_Request,
} from "../../../routes/otheracademicRoutes";
import {
  NO_DUES_REVIEWER_ROLES,
  getModuleRole,
  getRoleLabel,
  isStudentRole,
} from "../roleAccess";

function NoDuesRequest() {
  const role = useSelector((state) => state.user.role);
  const moduleRole = getModuleRole(role);
  const isReviewer = NO_DUES_REVIEWER_ROLES.has(moduleRole);
  const isFinalReviewer = moduleRole === "acadadmin";
  const isDomainReviewer = isReviewer && !isFinalReviewer;
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    data: [],
    total_due: "0.00",
    outstanding_count: 0,
  });
  const [requests, setRequests] = useState([]);
  const [remarks, setRemarks] = useState("");
  const [fileByRequest, setFileByRequest] = useState({});
  const [actionLoading, setActionLoading] = useState({});
  const [studentLookup, setStudentLookup] = useState("");
  const [entryStudent, setEntryStudent] = useState(null);
  const [entryList, setEntryList] = useState([]);
  const [entryForm, setEntryForm] = useState({
    entry_id: "",
    category: "",
    description: "",
    amount: 0,
    is_cleared: "false",
  });
  const [entryMeta, setEntryMeta] = useState({
    default_category: "",
    role_scope: "",
  });
  const [feedback, setFeedback] = useState(null);

  const token = localStorage.getItem("authToken");
  const acadAdminHasActionableRequests = requests.some(
    (req) =>
      ["pending", "in_progress"].includes(req.status) &&
      req.all_domain_approvals_complete,
  );
  const showReviewerActionsColumn =
    isDomainReviewer || (isFinalReviewer && acadAdminHasActionableRequests);

  const authHeaders = {
    headers: {
      Authorization: `Token ${token}`,
    },
  };

  const showFeedback = ({ message, color = "red" }) => {
    setFeedback({ message, color });
  };

  const fetchData = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const requestsPromise = axios.get(Get_NoDues_Requests, authHeaders);
      const summaryPromise = isStudentRole(role)
        ? axios.get(Get_NoDues_Summary, authHeaders)
        : Promise.resolve({
            data: { data: [], total_due: "0.00", outstanding_count: 0 },
          });
      const [summaryRes, requestsRes] = await Promise.all([
        summaryPromise,
        requestsPromise,
      ]);
      setSummary(
        summaryRes.data || {
          data: [],
          total_due: "0.00",
          outstanding_count: 0,
        },
      );
      setRequests(requestsRes.data?.data || []);
    } catch (error) {
      showFeedback({
        message: "Failed to fetch no-dues data.",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const resetEntryForm = () => {
    setEntryForm((prev) => ({
      entry_id: "",
      category: entryMeta.default_category || prev.category || "",
      description: "",
      amount: 0,
      is_cleared: "false",
    }));
  };

  const fetchStudentEntries = async () => {
    if (!studentLookup.trim()) {
      showFeedback({
        message: "Enter a student username or roll number.",
        color: "red",
      });
      return;
    }

    try {
      setActionLoading((prev) => ({ ...prev, studentLookup: true }));
      const response = await axios.get(NoDues_Entry_Management, {
        ...authHeaders,
        params: { student: studentLookup.trim() },
      });
      setEntryStudent(response.data?.student || null);
      setEntryList(response.data?.data || []);
      setEntryMeta({
        default_category: response.data?.default_category || "",
        role_scope: response.data?.role_scope || "",
      });
      setEntryForm({
        entry_id: "",
        category: response.data?.default_category || "",
        description: "",
        amount: 0,
        is_cleared: "false",
      });
    } catch (error) {
      setEntryStudent(null);
      setEntryList([]);
      showFeedback({
        message:
          error?.response?.data?.error ||
          "Unable to fetch no-dues entries for the student.",
        color: "red",
      });
    } finally {
      setActionLoading((prev) => ({ ...prev, studentLookup: false }));
    }
  };

  const saveNoDuesEntry = async () => {
    if (!studentLookup.trim()) {
      showFeedback({
        message: "Enter a student username or roll number.",
        color: "red",
      });
      return;
    }

    try {
      setActionLoading((prev) => ({ ...prev, saveEntry: true }));
      await axios.post(
        NoDues_Entry_Management,
        {
          student: studentLookup.trim(),
          entry_id: entryForm.entry_id || undefined,
          category: entryForm.category,
          description: entryForm.description,
          amount: entryForm.amount || 0,
          is_cleared: entryForm.is_cleared === "true",
        },
        authHeaders,
      );
      showFeedback({
        message: "No-dues entry saved successfully.",
        color: "green",
      });
      await fetchStudentEntries();
      await fetchData();
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Unable to save no-dues entry.",
        color: "red",
      });
    } finally {
      setActionLoading((prev) => ({ ...prev, saveEntry: false }));
    }
  };

  const submitRequest = async () => {
    try {
      await axios.post(Submit_NoDues_Request, { remarks }, authHeaders);
      showFeedback({
        message: "No dues request submitted successfully.",
        color: "green",
      });
      setRemarks("");
      fetchData();
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Unable to submit no-dues request.",
        color: "red",
      });
    }
  };

  const updateStatus = async (requestId, action) => {
    try {
      setActionLoading((prev) => ({
        ...prev,
        [`${action}-${requestId}`]: true,
      }));
      await axios.post(
        `${NoDues_Request_Action_Base}/${requestId}/${action}/`,
        {},
        authHeaders,
      );
      showFeedback({
        message: `No dues request ${action}d successfully.`,
        color: "green",
      });
      fetchData();
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Failed to update request status.",
        color: "red",
      });
    } finally {
      setActionLoading((prev) => ({
        ...prev,
        [`${action}-${requestId}`]: false,
      }));
    }
  };

  const approvalBadgeColor = (status) => {
    if (status === "approved") return "green";
    if (status === "rejected") return "red";
    return "yellow";
  };

  const uploadClearanceFile = async (requestId) => {
    const selectedFile = fileByRequest[requestId];
    if (!selectedFile) {
      showFeedback({
        message: "Please select a file before uploading.",
        color: "red",
      });
      return;
    }

    try {
      setActionLoading((prev) => ({ ...prev, [`upload-${requestId}`]: true }));
      const formData = new FormData();
      formData.append("clearance_file", selectedFile);
      await axios.post(
        `${NoDues_Upload_File_Base}/${requestId}/upload-file/`,
        formData,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        },
      );
      showFeedback({
        message: "Clearance file uploaded successfully.",
        color: "green",
      });
      setFileByRequest((prev) => ({ ...prev, [requestId]: null }));
      fetchData();
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Failed to upload clearance file.",
        color: "red",
      });
    } finally {
      setActionLoading((prev) => ({ ...prev, [`upload-${requestId}`]: false }));
    }
  };

  const downloadClearanceFile = async (
    requestId,
    fallbackName = "no_dues_clearance.pdf",
  ) => {
    try {
      setActionLoading((prev) => ({
        ...prev,
        [`download-${requestId}`]: true,
      }));
      const response = await axios.get(
        `${NoDues_Download_File_Base}/${requestId}/download-file/`,
        {
          ...authHeaders,
          responseType: "blob",
        },
      );
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fallbackName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Failed to download clearance file.",
        color: "red",
      });
    } finally {
      setActionLoading((prev) => ({
        ...prev,
        [`download-${requestId}`]: false,
      }));
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      <Title order={3} mb="md">
        {isReviewer
          ? `${getRoleLabel(moduleRole)} No Dues Queue`
          : "No Dues Request"}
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

      {isReviewer && (
        <Card withBorder mb="md" p="md">
          <Text fw={600} mb="sm">
            Manage No Dues Entries
          </Text>
          <Text size="sm" c="dimmed" mb="sm">
            Search by username or roll number. Your role can only manage entries
            inside its no-dues domain.
          </Text>
          <Group align="end" mb="md">
            <TextInput
              label="Student Username / Roll No"
              placeholder="Example: 21BCS002"
              value={studentLookup}
              onChange={(event) => setStudentLookup(event.currentTarget.value)}
              style={{ flex: 1 }}
            />
            <Button
              onClick={fetchStudentEntries}
              loading={actionLoading.studentLookup}
            >
              Fetch Entries
            </Button>
          </Group>

          {entryStudent && (
            <>
              <Text size="sm" mb="xs">
                Student: {entryStudent.name || entryStudent.username} (
                {entryStudent.roll_no || entryStudent.username}) | Department:{" "}
                {entryStudent.department || "-"}
              </Text>
              <Group align="end" mb="md">
                {!entryMeta.default_category && (
                  <TextInput
                    label="Category"
                    value={entryForm.category}
                    onChange={(event) =>
                      setEntryForm((prev) => ({
                        ...prev,
                        category: event.currentTarget.value,
                      }))
                    }
                    style={{ minWidth: 180 }}
                  />
                )}
                {entryMeta.default_category && (
                  <TextInput
                    label="Category"
                    value={entryMeta.default_category}
                    readOnly
                    style={{ minWidth: 180 }}
                  />
                )}
                <NumberInput
                  label="Amount"
                  value={entryForm.amount}
                  onChange={(value) =>
                    setEntryForm((prev) => ({
                      ...prev,
                      amount: Number(value) || 0,
                    }))
                  }
                  min={0}
                  decimalScale={2}
                  fixedDecimalScale
                  style={{ minWidth: 160 }}
                />
                <Select
                  label="Status"
                  value={entryForm.is_cleared}
                  onChange={(value) =>
                    setEntryForm((prev) => ({
                      ...prev,
                      is_cleared: value || "false",
                    }))
                  }
                  data={[
                    { value: "false", label: "Due" },
                    { value: "true", label: "Cleared" },
                  ]}
                  style={{ minWidth: 140 }}
                />
              </Group>
              <Textarea
                label="Description"
                placeholder="Add context for the due or clearance"
                value={entryForm.description}
                onChange={(event) =>
                  setEntryForm((prev) => ({
                    ...prev,
                    description: event.currentTarget.value,
                  }))
                }
                mb="md"
              />
              <Group mb="md">
                <Button
                  onClick={saveNoDuesEntry}
                  loading={actionLoading.saveEntry}
                >
                  {entryForm.entry_id ? "Update Entry" : "Save Entry"}
                </Button>
                <Button variant="light" onClick={resetEntryForm}>
                  Clear Form
                </Button>
              </Group>
              <Table withTableBorder striped mb="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Category</Table.Th>
                    <Table.Th>Description</Table.Th>
                    <Table.Th>Amount</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Action</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {entryList.length > 0 ? (
                    entryList.map((item) => (
                      <Table.Tr key={item.id}>
                        <Table.Td>{item.category}</Table.Td>
                        <Table.Td>{item.description || "-"}</Table.Td>
                        <Table.Td>₹{item.amount}</Table.Td>
                        <Table.Td>
                          <Badge color={item.is_cleared ? "green" : "red"}>
                            {item.is_cleared ? "Cleared" : "Due"}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Button
                            size="xs"
                            variant="light"
                            onClick={() =>
                              setEntryForm({
                                entry_id: item.id,
                                category: item.category,
                                description: item.description || "",
                                amount: Number(item.amount) || 0,
                                is_cleared: item.is_cleared ? "true" : "false",
                              })
                            }
                          >
                            Edit
                          </Button>
                        </Table.Td>
                      </Table.Tr>
                    ))
                  ) : (
                    <Table.Tr>
                      <Table.Td colSpan={5}>
                        No visible no-dues entries found for this student.
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
            </>
          )}
        </Card>
      )}

      {!isReviewer && (
        <Card withBorder mb="md" p="md">
          <Group justify="space-between" mb="sm">
            <Text fw={600}>Dues Summary</Text>
            <Badge color={Number(summary.total_due) > 0 ? "red" : "green"}>
              Total Due: ₹{summary.total_due}
            </Badge>
          </Group>
          <Text size="sm" c="dimmed" mb="sm">
            Outstanding Dues Count: {summary.outstanding_count}
          </Text>
          <Table withTableBorder striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Category</Table.Th>
                <Table.Th>Description</Table.Th>
                <Table.Th>Amount</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {summary.data?.length > 0 ? (
                summary.data.map((item) => (
                  <Table.Tr key={item.id}>
                    <Table.Td>{item.category}</Table.Td>
                    <Table.Td>{item.description || "-"}</Table.Td>
                    <Table.Td>₹{item.amount}</Table.Td>
                    <Table.Td>
                      <Badge color={item.is_cleared ? "green" : "red"}>
                        {item.is_cleared ? "Cleared" : "Due"}
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={4}>No dues entries found.</Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Card>
      )}

      {!isReviewer && (
        <Card withBorder mb="md" p="md">
          <Text fw={600} mb="sm">
            Submit No Dues Request
          </Text>
          <Textarea
            placeholder="Optional remarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            mb="sm"
          />
          <Button onClick={submitRequest}>Submit Request</Button>
        </Card>
      )}

      <Card withBorder p="md">
        <Text fw={600} mb="sm">
          {isReviewer ? "Requests Assigned To You" : "My No Dues Requests"}
        </Text>
        {isReviewer && (
          <Text size="sm" c="dimmed" mb="sm">
            {isFinalReviewer
              ? "Academic Admin can finalize and issue the certificate only after mess, hostel, librarian, and lab approvals are completed."
              : "Use your domain panel above to manage entries, then record your domain approval or rejection here."}
          </Text>
        )}
        <Table withTableBorder striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>ID</Table.Th>
              <Table.Th>Student</Table.Th>
              <Table.Th>Total Due Snapshot</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Requested At</Table.Th>
              <Table.Th>Reviewed By</Table.Th>
              <Table.Th>Domain Clearances</Table.Th>
              <Table.Th>Clearance File</Table.Th>
              {showReviewerActionsColumn && <Table.Th>Actions</Table.Th>}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {requests.length > 0 ? (
              requests.map((req) => (
                <Table.Tr key={req.id}>
                  <Table.Td>{req.id}</Table.Td>
                  <Table.Td>{req.student}</Table.Td>
                  <Table.Td>₹{req.total_due_snapshot}</Table.Td>
                  <Table.Td>
                    <Badge
                      color={
                        req.status === "approved"
                          ? "green"
                          : req.status === "rejected"
                            ? "red"
                            : req.status === "in_progress"
                              ? "blue"
                              : "yellow"
                      }
                    >
                      {req.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {new Date(req.requested_at).toLocaleString()}
                  </Table.Td>
                  <Table.Td>{req.reviewed_by || "-"}</Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      {Object.entries(req.domain_approvals || {}).map(
                        ([approvalRole, details]) => (
                          <Badge
                            key={approvalRole}
                            color={approvalBadgeColor(details.status)}
                            variant="light"
                          >
                            {approvalRole.replace(/_/g, " ")}: {details.status}
                          </Badge>
                        ),
                      )}
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    {isReviewer ? (
                      isFinalReviewer && req.status === "approved" ? (
                        <Group gap="xs">
                          <input
                            type="file"
                            onChange={(event) =>
                              setFileByRequest((prev) => ({
                                ...prev,
                                [req.id]: event.target.files?.[0] || null,
                              }))
                            }
                          />
                          <Button
                            size="xs"
                            onClick={() => uploadClearanceFile(req.id)}
                            loading={actionLoading[`upload-${req.id}`]}
                          >
                            Upload
                          </Button>
                          {req.has_clearance_file && (
                            <Button
                              size="xs"
                              variant="light"
                              onClick={() =>
                                downloadClearanceFile(
                                  req.id,
                                  req.clearance_file_name ||
                                    "no_dues_clearance",
                                )
                              }
                              loading={actionLoading[`download-${req.id}`]}
                            >
                              Download
                            </Button>
                          )}
                        </Group>
                      ) : (
                        "-"
                      )
                    ) : req.status === "approved" && req.has_clearance_file ? (
                      <Button
                        size="xs"
                        variant="light"
                        onClick={() =>
                          downloadClearanceFile(
                            req.id,
                            req.clearance_file_name || "no_dues_clearance",
                          )
                        }
                        loading={actionLoading[`download-${req.id}`]}
                      >
                        Download
                      </Button>
                    ) : (
                      "-"
                    )}
                  </Table.Td>
                  {showReviewerActionsColumn && (
                    <Table.Td>
                      {isDomainReviewer && (
                        <Text size="xs" c="dimmed" mb={6}>
                          {req.visibility_scope || "Scoped review"}
                        </Text>
                      )}
                      {["pending", "in_progress"].includes(req.status) &&
                      (isDomainReviewer ||
                        (isFinalReviewer &&
                          req.all_domain_approvals_complete)) ? (
                        <Group gap="xs">
                          <Button
                            size="xs"
                            color="green"
                            onClick={() => updateStatus(req.id, "approve")}
                            loading={actionLoading[`approve-${req.id}`]}
                          >
                            {isFinalReviewer ? "Finalize" : "Approve"}
                          </Button>
                          {(isFinalReviewer || isDomainReviewer) && (
                            <Button
                              size="xs"
                              color="red"
                              onClick={() => updateStatus(req.id, "reject")}
                              loading={actionLoading[`reject-${req.id}`]}
                            >
                              Reject
                            </Button>
                          )}
                        </Group>
                      ) : (
                        "-"
                      )}
                    </Table.Td>
                  )}
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={showReviewerActionsColumn ? 9 : 8}>
                  No requests found.
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Card>
    </div>
  );
}

export default NoDuesRequest;
