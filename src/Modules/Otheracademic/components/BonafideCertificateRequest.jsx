import { useEffect, useState } from "react";
import axios from "axios";
import {
  Badge,
  Button,
  Card,
  Group,
  Alert,
  Loader,
  Select,
  Table,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import { useSelector } from "react-redux";
import {
  Bonafide_Request_Action_Base,
  Bonafide_Send_Certificate_Base,
  Bonafide_Download_Certificate_Base,
  Get_Bonafide_Certificate_Options,
  Get_Bonafide_Requests,
  Submit_Bonafide_Request,
} from "../../../routes/otheracademicRoutes";
import {
  BONAFIDE_REVIEWER_ROLES,
  getModuleRole,
  getRoleLabel,
  isStudentRole,
} from "../roleAccess";

function BonafideCertificateRequest() {
  const role = useSelector((state) => state.user.role);
  const moduleRole = getModuleRole(role);
  const isReviewer = BONAFIDE_REVIEWER_ROLES.has(moduleRole);
  const isStudent = isStudentRole(role);
  const token = localStorage.getItem("authToken");

  const [loading, setLoading] = useState(true);
  const [certificateOptions, setCertificateOptions] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [purpose, setPurpose] = useState("");
  const [requests, setRequests] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState({});
  const [feedback, setFeedback] = useState(null);

  const authHeaders = {
    headers: { Authorization: `Token ${token}` },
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
      const requestsPromise = axios.get(Get_Bonafide_Requests, authHeaders);
      const optionsPromise = isStudent
        ? axios.get(Get_Bonafide_Certificate_Options, authHeaders)
        : Promise.resolve({ data: { data: [] } });
      const [optionsRes, requestsRes] = await Promise.all([
        optionsPromise,
        requestsPromise,
      ]);
      setCertificateOptions(optionsRes.data?.data || []);
      setRequests(requestsRes.data?.data || []);
    } catch (error) {
      showFeedback({
        message: "Failed to load bonafide details.",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const submitRequest = async () => {
    if (!selectedType || !purpose.trim()) {
      showFeedback({
        message: "Please select certificate type and enter purpose.",
        color: "red",
      });
      return;
    }

    try {
      await axios.post(
        Submit_Bonafide_Request,
        {
          certificate_type: selectedType,
          purpose: purpose.trim(),
        },
        authHeaders,
      );
      showFeedback({
        message: "Bonafide certificate request submitted successfully.",
        color: "green",
      });
      setSelectedType(null);
      setPurpose("");
      fetchData();
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Unable to submit bonafide request.",
        color: "red",
      });
    }
  };

  const updateStatus = async (requestId, action) => {
    try {
      await axios.post(
        `${Bonafide_Request_Action_Base}/${requestId}/${action}/`,
        {},
        authHeaders,
      );
      showFeedback({
        message: `Bonafide request ${action}d successfully.`,
        color: "green",
      });
      fetchData();
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Failed to update bonafide request.",
        color: "red",
      });
    }
  };

  const withdrawRequest = async (requestId) => {
    try {
      await axios.post(
        `${Bonafide_Request_Action_Base}/${requestId}/withdraw/`,
        {},
        authHeaders,
      );
      showFeedback({
        message: "Bonafide request withdrawn successfully.",
        color: "green",
      });
      fetchData();
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error ||
          "Failed to withdraw bonafide request.",
        color: "red",
      });
    }
  };

  const handleFileSelect = (requestId, file) => {
    setSelectedFiles((prev) => ({ ...prev, [requestId]: file }));
  };

  const sendCertificate = async (requestId) => {
    const file = selectedFiles[requestId];
    if (!file) {
      showFeedback({
        message: "Please choose a certificate file first.",
        color: "red",
      });
      return;
    }

    const formData = new FormData();
    formData.append("certificate_file", file);

    try {
      await axios.post(
        `${Bonafide_Send_Certificate_Base}/${requestId}/send-certificate/`,
        formData,
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      showFeedback({
        message: "Certificate sent successfully.",
        color: "green",
      });
      setSelectedFiles((prev) => ({ ...prev, [requestId]: null }));
      fetchData();
    } catch (error) {
      showFeedback({
        message: error?.response?.data?.error || "Failed to send certificate.",
        color: "red",
      });
    }
  };

  const downloadCertificate = async (requestId, certificateTypeLabel) => {
    try {
      const response = await axios.get(
        `${Bonafide_Download_Certificate_Base}/${requestId}/download/`,
        {
          headers: { Authorization: `Token ${token}` },
          responseType: "blob",
        },
      );

      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute(
        "download",
        `${certificateTypeLabel || "bonafide"}_certificate.pdf`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      showFeedback({
        message:
          error?.response?.data?.error || "Unable to download certificate.",
        color: "red",
      });
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      <Title order={3} mb="md">
        {isReviewer
          ? `${getRoleLabel(moduleRole)} Bonafide Queue`
          : "Bonafide Certificate Request"}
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

      {isStudent && (
        <Card withBorder mb="md" p="md">
          <Text fw={600} mb="sm">
            Apply for Bonafide Certificate
          </Text>
          <Select
            label="Certificate Type"
            placeholder="Select certificate type"
            data={certificateOptions}
            value={selectedType}
            onChange={setSelectedType}
            mb="sm"
          />
          <Textarea
            label="Purpose"
            placeholder="Why do you need this certificate?"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            mb="sm"
            minRows={3}
          />
          <Button onClick={submitRequest}>Submit Request</Button>
        </Card>
      )}

      {!isReviewer && !isStudent ? (
        <Card withBorder mb="md" p="md">
          <Text c="dimmed">
            Bonafide requests can be submitted only by students and processed
            only by Academic Admin.
          </Text>
        </Card>
      ) : null}

      <Card withBorder p="md">
        <Text fw={600} mb="sm">
          {isReviewer ? "Requests Assigned To You" : "My Bonafide Requests"}
        </Text>
        {isReviewer && (
          <Text size="sm" c="dimmed" mb="sm">
            Only Academic Admin can review, approve, and issue bonafide
            certificates.
          </Text>
        )}
        <Table withTableBorder striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>ID</Table.Th>
              <Table.Th>Student</Table.Th>
              <Table.Th>Certificate</Table.Th>
              <Table.Th>Purpose</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Requested At</Table.Th>
              <Table.Th>Certificate</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {requests.length > 0 ? (
              requests.map((req) => (
                <Table.Tr key={req.id}>
                  <Table.Td>{req.id}</Table.Td>
                  <Table.Td>{req.student}</Table.Td>
                  <Table.Td>{req.certificate_type_label}</Table.Td>
                  <Table.Td>{req.purpose}</Table.Td>
                  <Table.Td>
                    <Badge
                      color={
                        req.status === "approved"
                          ? "green"
                          : req.status === "rejected"
                            ? "red"
                            : "yellow"
                      }
                    >
                      {req.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {new Date(req.requested_at).toLocaleString()}
                  </Table.Td>
                  <Table.Td>
                    {req.status === "approved" && req.certificate_sent ? (
                      <Button
                        size="xs"
                        variant="light"
                        onClick={() =>
                          downloadCertificate(
                            req.id,
                            req.certificate_type_label,
                          )
                        }
                      >
                        Download
                      </Button>
                    ) : (
                      <Text size="sm" c="dimmed">
                        Not sent
                      </Text>
                    )}
                  </Table.Td>
                  {isReviewer && (
                    <Table.Td>
                      <Group gap="xs" wrap="wrap">
                        {req.status === "pending" && (
                          <>
                            <Button
                              size="xs"
                              color="green"
                              onClick={() => updateStatus(req.id, "approve")}
                            >
                              Approve
                            </Button>
                            <Button
                              size="xs"
                              color="red"
                              onClick={() => updateStatus(req.id, "reject")}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {req.status === "approved" && (
                          <>
                            <input
                              type="file"
                              onChange={(e) =>
                                handleFileSelect(
                                  req.id,
                                  e.target.files?.[0] || null,
                                )
                              }
                              accept=".pdf,.doc,.docx"
                            />
                            <Button
                              size="xs"
                              color="blue"
                              onClick={() => sendCertificate(req.id)}
                            >
                              Send Certificate
                            </Button>
                          </>
                        )}
                      </Group>
                    </Table.Td>
                  )}
                  {!isReviewer && (
                    <Table.Td>
                      {req.can_withdraw ? (
                        <Button
                          size="xs"
                          color="red"
                          variant="outline"
                          onClick={() => withdrawRequest(req.id)}
                        >
                          Withdraw
                        </Button>
                      ) : (
                        "-"
                      )}
                    </Table.Td>
                  )}
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={8}>No bonafide requests found.</Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Card>
    </div>
  );
}

export default BonafideCertificateRequest;
