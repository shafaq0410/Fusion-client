import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  Alert,
  Badge,
  Button,
  Card,
  Center,
  Checkbox,
  Divider,
  Group,
  Loader,
  MultiSelect,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
} from "@mantine/core";
import axios from "axios";
import {
  PG_Seminar_Base,
  PG_Seminar_List,
  PG_Seminar_Request,
  PG_Seminar_Withdraw_Base,
  PG_Supervisor_Assignment_Create,
  PG_TA_Assignment_Create,
  PG_Workflow_Options,
} from "../../../routes/otheracademicRoutes";
import {
  SEMINAR_REVIEWER_ROLES,
  getModuleRole,
  getRoleLabel,
} from "../roleAccess";

function SeminarRequest() {
  const role = useSelector((state) => state.user.role);
  const isPgStudent = useSelector((state) => state.user.is_pg_student);
  const moduleRole = getModuleRole(role);
  const isReviewer = SEMINAR_REVIEWER_ROLES.has(moduleRole);
  const isWorkflowAdmin = moduleRole === "admin";

  const [topic, setTopic] = useState("");
  const [abstract, setAbstract] = useState("");
  const [requests, setRequests] = useState([]);
  const [workflowOptions, setWorkflowOptions] = useState({
    students: [],
    pgStudents: [],
    faculty: [],
    courses: [],
  });
  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [withdrawLoadingId, setWithdrawLoadingId] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedSeminarId, setSelectedSeminarId] = useState("");
  const [selectedAssignmentStudentId, setSelectedAssignmentStudentId] =
    useState("");

  const [supervisorId, setSupervisorId] = useState("");
  const [supervisorReason, setSupervisorReason] = useState("");

  const [taCourseId, setTaCourseId] = useState("");
  const [taFacultyId, setTaFacultyId] = useState("");
  const [taStartDate, setTaStartDate] = useState("");
  const [taEndDate, setTaEndDate] = useState("");
  const [requiresHodApproval, setRequiresHodApproval] = useState(false);
  const [taRemarks, setTaRemarks] = useState("");

  const [scheduledStart, setScheduledStart] = useState("");
  const [scheduledEnd, setScheduledEnd] = useState("");
  const [venue, setVenue] = useState("");
  const [panelFacultyIds, setPanelFacultyIds] = useState([]);
  const [evaluationNotes, setEvaluationNotes] = useState("");

  const authToken = localStorage.getItem("authToken");

  const getHeaders = () => ({
    Authorization: `Token ${authToken}`,
    "Content-Type": "application/json",
  });

  const showFeedback = (message, color = "blue") => {
    if (color === "green") {
      setSuccessMessage(message);
      setError("");
      return;
    }
    setError(message);
    setSuccessMessage("");
  };

  const explainWorkflowError = (message, actionLabel) => {
    const value = message || `Failed to ${actionLabel}.`;
    const lowered = value.toLowerCase();
    if (lowered.includes("venue conflict")) {
      return `${value} Pick another venue or change the seminar time slot.`;
    }
    if (lowered.includes("faculty conflict")) {
      return `${value} At least one selected panel member is already busy in that time window.`;
    }
    if (lowered.includes("overlapping ta assignment")) {
      return `${value} This student already has a TA assignment covering part of that date range.`;
    }
    if (lowered.includes("workload limit exceeded")) {
      return `${value} Choose another supervisor or increase the allowed workload in the backend flow.`;
    }
    if (lowered.includes("must be assigned")) {
      return `${value} Complete the required assignment step first, then try again.`;
    }
    return value;
  };

  const clearFeedback = () => {
    setError("");
    setSuccessMessage("");
  };

  const fetchSeminars = async () => {
    try {
      setError("");
      const response = await axios.get(PG_Seminar_List, {
        headers: getHeaders(),
      });
      const seminarData = response.data?.data || [];
      setRequests(seminarData);
      if (!selectedSeminarId && seminarData.length > 0) {
        setSelectedSeminarId(String(seminarData[0].id));
      }
    } catch (err) {
      const message =
        err?.response?.data?.error || "Failed to load seminar requests.";
      setError(message);
      showFeedback(message, "red");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkflowOptions = async () => {
    if (!isWorkflowAdmin) return;
    try {
      setOptionsLoading(true);
      const response = await axios.get(PG_Workflow_Options, {
        headers: getHeaders(),
      });
      setWorkflowOptions({
        students: response.data?.students || [],
        pgStudents: response.data?.pg_students || [],
        faculty: response.data?.faculty || [],
        courses: response.data?.courses || [],
      });
    } catch (err) {
      const message =
        err?.response?.data?.error || "Failed to load workflow options.";
      setError(message);
      showFeedback(message, "red");
      setWorkflowOptions({
        students: [],
        pgStudents: [],
        faculty: [],
        courses: [],
      });
    } finally {
      setOptionsLoading(false);
    }
  };

  useEffect(() => {
    if (!authToken) {
      setError("Please login to use Seminar Request.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      await Promise.all([fetchSeminars(), fetchWorkflowOptions()]);
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken, isWorkflowAdmin]);

  const selectedSeminar = useMemo(
    () =>
      requests.find(
        (request) => String(request.id) === String(selectedSeminarId),
      ) || null,
    [requests, selectedSeminarId],
  );

  useEffect(() => {
    if (!selectedSeminar) return;

    setScheduledStart(
      selectedSeminar.scheduled_start
        ? selectedSeminar.scheduled_start.slice(0, 16)
        : "",
    );
    setScheduledEnd(
      selectedSeminar.scheduled_end
        ? selectedSeminar.scheduled_end.slice(0, 16)
        : "",
    );
    setVenue(selectedSeminar.venue || "");
    setPanelFacultyIds(
      (selectedSeminar.panel_faculty || []).map((member) => String(member.id)),
    );
    setEvaluationNotes(selectedSeminar.evaluation_notes || "");
  }, [selectedSeminar]);

  useEffect(() => {
    if (selectedSeminar?.student_id) {
      setSelectedAssignmentStudentId(String(selectedSeminar.student_id));
    }
  }, [selectedSeminar]);

  useEffect(() => {
    if (!selectedAssignmentStudentId && workflowOptions.pgStudents.length > 0) {
      setSelectedAssignmentStudentId(String(workflowOptions.pgStudents[0].id));
    }
  }, [selectedAssignmentStudentId, workflowOptions.pgStudents]);

  const selectedStudent = useMemo(
    () =>
      workflowOptions.pgStudents.find(
        (student) => String(student.id) === String(selectedAssignmentStudentId),
      ) || null,
    [workflowOptions.pgStudents, selectedAssignmentStudentId],
  );

  const selectedStudentDepartment = (selectedStudent?.department || "")
    .trim()
    .toLowerCase();

  const eligibleFaculty = useMemo(() => {
    if (!selectedStudentDepartment) return workflowOptions.faculty;
    return workflowOptions.faculty.filter(
      (faculty) =>
        (faculty.department || "").trim().toLowerCase() ===
        selectedStudentDepartment,
    );
  }, [workflowOptions.faculty, selectedStudentDepartment]);

  const eligibleCourses = useMemo(() => {
    if (!selectedStudentDepartment) return workflowOptions.courses;
    return workflowOptions.courses.filter(
      (course) =>
        (course.department || "").trim().toLowerCase() ===
        selectedStudentDepartment,
    );
  }, [workflowOptions.courses, selectedStudentDepartment]);

  const seminarOptions = requests.map((request) => ({
    value: String(request.id),
    label: `${request.topic} (${request.student_name || request.student_id})`,
  }));

  const studentOptions = workflowOptions.pgStudents.map((student) => ({
    value: String(student.id),
    label: `${student.name} (${student.roll_no || student.username})`,
  }));

  const facultyOptions = eligibleFaculty.map((faculty) => ({
    value: String(faculty.id),
    label: `${faculty.name} (${faculty.username})`,
  }));

  const courseOptions = eligibleCourses.map((course) => ({
    value: String(course.id),
    label: `${course.course_code} - ${course.course_name}`,
  }));

  const panelFacultyOptions = eligibleFaculty.map((faculty) => ({
    value: String(faculty.id),
    label: `${faculty.name} (${faculty.username})`,
  }));

  const handleSubmit = async () => {
    if (!topic.trim()) {
      showFeedback(
        "Enter a seminar topic before submitting the request.",
        "yellow",
      );
      return;
    }

    try {
      setSubmitLoading(true);
      clearFeedback();
      await axios.post(
        PG_Seminar_Request,
        {
          topic: topic.trim(),
          abstract: abstract.trim(),
        },
        { headers: getHeaders() },
      );
      showFeedback("The seminar request has been sent successfully.", "green");
      setTopic("");
      setAbstract("");
      await fetchSeminars();
    } catch (err) {
      const message =
        err?.response?.data?.error || "Failed to submit seminar request.";
      showFeedback(message, "red");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleWithdrawSeminar = async (seminarId) => {
    try {
      setWithdrawLoadingId(String(seminarId));
      clearFeedback();
      await axios.post(
        `${PG_Seminar_Withdraw_Base}/${seminarId}/withdraw/`,
        {},
        { headers: getHeaders() },
      );
      showFeedback("The seminar request has been withdrawn.", "green");
      await fetchSeminars();
    } catch (err) {
      const message =
        err?.response?.data?.error || "Failed to withdraw seminar request.";
      showFeedback(message, "red");
    } finally {
      setWithdrawLoadingId("");
    }
  };

  const refreshWorkflowState = async (message) => {
    await fetchSeminars();
    await fetchWorkflowOptions();
    showFeedback(message, "green");
  };

  const handleAssignSupervisor = async () => {
    if (!selectedAssignmentStudentId || !supervisorId) {
      showFeedback(
        "Choose both a student and a supervisor before assigning.",
        "yellow",
      );
      return;
    }

    try {
      setActionLoading("supervisor");
      clearFeedback();
      await axios.post(
        PG_Supervisor_Assignment_Create,
        {
          student_id: Number(selectedAssignmentStudentId),
          supervisor_id: Number(supervisorId),
          reason: supervisorReason.trim(),
        },
        { headers: getHeaders() },
      );
      setSupervisorReason("");
      await refreshWorkflowState("Supervisor assigned successfully.");
    } catch (err) {
      const message = explainWorkflowError(
        err?.response?.data?.error || "Failed to assign supervisor.",
        "assign supervisor",
      );
      showFeedback(message, "red");
    } finally {
      setActionLoading("");
    }
  };

  const handleAssignTa = async () => {
    if (
      !selectedAssignmentStudentId ||
      !taCourseId ||
      !taFacultyId ||
      !taStartDate ||
      !taEndDate
    ) {
      showFeedback(
        "Choose the student, course, faculty, and both TA dates.",
        "yellow",
      );
      return;
    }

    try {
      setActionLoading("ta");
      clearFeedback();
      await axios.post(
        PG_TA_Assignment_Create,
        {
          student_id: Number(selectedAssignmentStudentId),
          course_id: Number(taCourseId),
          faculty_id: Number(taFacultyId),
          start_date: taStartDate,
          end_date: taEndDate,
          requires_hod_approval: requiresHodApproval,
          remarks: taRemarks.trim(),
        },
        { headers: getHeaders() },
      );
      setTaRemarks("");
      await refreshWorkflowState("TA assignment created successfully.");
    } catch (err) {
      const message = explainWorkflowError(
        err?.response?.data?.error || "Failed to assign TA.",
        "assign TA",
      );
      showFeedback(message, "red");
    } finally {
      setActionLoading("");
    }
  };

  const handleScheduleSeminar = async () => {
    if (
      !selectedSeminarId ||
      !scheduledStart ||
      !scheduledEnd ||
      !venue.trim() ||
      panelFacultyIds.length === 0
    ) {
      showFeedback(
        "Choose the seminar, time slot, venue, and at least one panel faculty member.",
        "yellow",
      );
      return;
    }

    try {
      setActionLoading("schedule");
      clearFeedback();
      await axios.post(
        `${PG_Seminar_Base}/${selectedSeminarId}/schedule/`,
        {
          scheduled_start: scheduledStart,
          scheduled_end: scheduledEnd,
          venue: venue.trim(),
          panel_faculty_ids: panelFacultyIds.map((id) => Number(id)),
        },
        { headers: getHeaders() },
      );
      await refreshWorkflowState("Seminar scheduled successfully.");
    } catch (err) {
      const message = explainWorkflowError(
        err?.response?.data?.error || "Failed to schedule seminar.",
        "schedule seminar",
      );
      showFeedback(message, "red");
    } finally {
      setActionLoading("");
    }
  };

  const handleCompleteSeminar = async () => {
    if (!selectedSeminarId) {
      showFeedback(
        "Choose a seminar before marking it as completed.",
        "yellow",
      );
      return;
    }

    try {
      setActionLoading("complete");
      clearFeedback();
      await axios.post(
        `${PG_Seminar_Base}/${selectedSeminarId}/complete/`,
        {},
        { headers: getHeaders() },
      );
      await refreshWorkflowState("Seminar marked as completed.");
    } catch (err) {
      const message =
        err?.response?.data?.error || "Failed to complete seminar.";
      showFeedback(message, "red");
    } finally {
      setActionLoading("");
    }
  };

  const handleEvaluateSeminar = async () => {
    if (!selectedSeminarId) {
      showFeedback("Choose a seminar before evaluating it.", "yellow");
      return;
    }

    try {
      setActionLoading("evaluate");
      clearFeedback();
      await axios.post(
        `${PG_Seminar_Base}/${selectedSeminarId}/evaluate/`,
        { evaluation_notes: evaluationNotes.trim() },
        { headers: getHeaders() },
      );
      await refreshWorkflowState("Seminar evaluated successfully.");
    } catch (err) {
      const message = explainWorkflowError(
        err?.response?.data?.error || "Failed to evaluate seminar.",
        "evaluate seminar",
      );
      showFeedback(message, "red");
    } finally {
      setActionLoading("");
    }
  };

  const getStatusColor = (statusValue) => {
    if (statusValue === "requested") return "yellow";
    if (statusValue === "scheduled") return "blue";
    if (statusValue === "completed") return "grape";
    if (statusValue === "evaluated") return "green";
    return "gray";
  };

  const getAssignedTaLabel = (request) => {
    const taName = request.assigned_ta?.faculty_name;
    const courseCode = request.assigned_ta?.course_code;

    if (courseCode && taName) {
      return `${taName} (${courseCode})`;
    }

    if (courseCode) {
      return courseCode;
    }

    return taName || "-";
  };

  const getAssignedSupervisorLabel = (request) =>
    request.assigned_supervisor?.supervisor_name || "-";
  const getStatusDescription = (statusValue) => {
    if (statusValue === "requested")
      return "Waiting for TA, supervisor, and scheduling details.";
    if (statusValue === "scheduled")
      return "Scheduled successfully. Ready to be marked completed after delivery.";
    if (statusValue === "completed")
      return "Completed and waiting for evaluation notes.";
    if (statusValue === "evaluated") return "Workflow finished.";
    return "No seminar selected yet.";
  };

  if (moduleRole === "student" && !isPgStudent) {
    return (
      <Center py="xl">
        <Alert color="yellow">Seminar is available only for PG students.</Alert>
      </Center>
    );
  }

  if (loading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  return (
    <Stack gap="lg" p="md">
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Stack gap="md">
            <Text fw={500} size="lg">
              {isReviewer
                ? `${getRoleLabel(moduleRole)} Seminar Queue`
                : "Seminar Request"}
            </Text>
            {error && <Alert color="red">{error}</Alert>}
            {successMessage && <Alert color="green">{successMessage}</Alert>}

            {isReviewer ? (
              <Alert color="blue">
                {isWorkflowAdmin
                  ? "You can assign supervisors, allot TAs, and move seminar requests through the workflow here."
                  : "You can review only the seminar items assigned to your role."}
              </Alert>
            ) : (
              <>
                <TextInput
                  label="Seminar Topic"
                  placeholder="Enter seminar topic"
                  value={topic}
                  onChange={(event) => setTopic(event.currentTarget.value)}
                  required
                />
                <Textarea
                  label="Abstract"
                  placeholder="Enter short abstract (optional)"
                  value={abstract}
                  onChange={(event) => setAbstract(event.currentTarget.value)}
                  rows={5}
                />
                <Group justify="flex-end">
                  <Button
                    variant="default"
                    onClick={() => {
                      setTopic("");
                      setAbstract("");
                    }}
                  >
                    Clear
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    loading={submitLoading}
                    disabled={!topic.trim()}
                  >
                    Submit Request
                  </Button>
                </Group>
              </>
            )}
          </Stack>
        </Card>

        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Stack gap="md">
            <Text fw={500} size="lg">
              {isReviewer
                ? `Seminar Tasks (${requests.length})`
                : `My Seminar Requests (${requests.length})`}
            </Text>
            {requests.length === 0 ? (
              <Alert color="blue">No seminar requests found.</Alert>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Topic</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th>Assigned TA</Table.Th>
                      <Table.Th>Assigned Supervisor</Table.Th>
                      <Table.Th>Scheduled Slot</Table.Th>
                      <Table.Th>Venue</Table.Th>
                      {isReviewer && <Table.Th>Student</Table.Th>}
                      {(isWorkflowAdmin || !isReviewer) && (
                        <Table.Th>Action</Table.Th>
                      )}
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {requests.map((request) => (
                      <Table.Tr key={request.id}>
                        <Table.Td>{request.topic}</Table.Td>
                        <Table.Td>
                          <Badge color={getStatusColor(request.status)}>
                            {request.status}
                          </Badge>
                        </Table.Td>
                        <Table.Td>{getAssignedTaLabel(request)}</Table.Td>
                        <Table.Td>
                          {getAssignedSupervisorLabel(request)}
                        </Table.Td>
                        <Table.Td>
                          {request.scheduled_start
                            ? new Date(request.scheduled_start).toLocaleString()
                            : "-"}
                        </Table.Td>
                        <Table.Td>{request.venue || "-"}</Table.Td>
                        {isReviewer && (
                          <Table.Td>
                            {request.student_name || request.student || "-"}
                          </Table.Td>
                        )}
                        {isWorkflowAdmin && (
                          <Table.Td>
                            <Button
                              size="xs"
                              variant={
                                String(selectedSeminarId) === String(request.id)
                                  ? "filled"
                                  : "light"
                              }
                              onClick={() =>
                                setSelectedSeminarId(String(request.id))
                              }
                            >
                              Manage
                            </Button>
                          </Table.Td>
                        )}
                        {!isReviewer && (
                          <Table.Td>
                            {request.status === "requested" ? (
                              <Button
                                size="xs"
                                color="red"
                                variant="light"
                                loading={
                                  withdrawLoadingId === String(request.id)
                                }
                                onClick={() =>
                                  handleWithdrawSeminar(request.id)
                                }
                              >
                                Withdraw
                              </Button>
                            ) : (
                              "-"
                            )}
                          </Table.Td>
                        )}
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </div>
            )}
          </Stack>
        </Card>
      </SimpleGrid>

      {isWorkflowAdmin && (
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Stack gap="lg">
            <Group justify="space-between" align="flex-start">
              <div>
                <Text fw={500} size="lg">
                  Workflow Admin Actions
                </Text>
                <Text c="dimmed" size="sm">
                  Select a seminar request here and move it through scheduling,
                  completion, and evaluation.
                </Text>
              </div>
              {optionsLoading && <Loader size="sm" />}
            </Group>

            <SimpleGrid cols={{ base: 1, md: 1 }} spacing="lg">
              <Select
                label="Selected Seminar"
                placeholder="Choose a seminar request"
                data={seminarOptions}
                value={selectedSeminarId}
                onChange={(value) => setSelectedSeminarId(value || "")}
                searchable
                nothingFoundMessage="No seminars"
              />
            </SimpleGrid>

            <SimpleGrid cols={{ base: 1, md: 4 }} spacing="md">
              <Card withBorder radius="md" padding="sm">
                <Text size="xs" c="dimmed">
                  Current status
                </Text>
                <Badge mt="xs" color={getStatusColor(selectedSeminar?.status)}>
                  {selectedSeminar?.status || "not selected"}
                </Badge>
              </Card>
              <Card withBorder radius="md" padding="sm">
                <Text size="xs" c="dimmed">
                  Assigned TA
                </Text>
                <Text mt="xs" fw={500}>
                  {selectedSeminar ? getAssignedTaLabel(selectedSeminar) : "-"}
                </Text>
              </Card>
              <Card withBorder radius="md" padding="sm">
                <Text size="xs" c="dimmed">
                  Assigned Supervisor
                </Text>
                <Text mt="xs" fw={500}>
                  {selectedSeminar
                    ? getAssignedSupervisorLabel(selectedSeminar)
                    : "-"}
                </Text>
              </Card>
              <Card withBorder radius="md" padding="sm">
                <Text size="xs" c="dimmed">
                  Selected student
                </Text>
                <Text mt="xs" fw={500}>
                  {selectedSeminar?.student_name || "-"}
                </Text>
              </Card>
            </SimpleGrid>

            <Alert
              color={selectedSeminar?.status === "evaluated" ? "green" : "blue"}
            >
              {getStatusDescription(selectedSeminar?.status)}
            </Alert>

            <Divider />

            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
              <Card withBorder radius="md" padding="md">
                <Stack gap="sm">
                  <Text fw={500}>Assign Supervisor</Text>
                  <Select
                    label="PG Student"
                    placeholder="Choose a student"
                    data={studentOptions}
                    value={selectedAssignmentStudentId}
                    onChange={(value) =>
                      setSelectedAssignmentStudentId(value || "")
                    }
                    searchable
                    nothingFoundMessage="No PG students"
                  />
                  <Select
                    label="Supervisor"
                    placeholder="Choose a faculty member"
                    data={facultyOptions}
                    value={supervisorId}
                    onChange={(value) => setSupervisorId(value || "")}
                    searchable
                    nothingFoundMessage="No eligible faculty"
                  />
                  <Textarea
                    label="Reason"
                    placeholder="Add assignment reason"
                    rows={3}
                    value={supervisorReason}
                    onChange={(event) =>
                      setSupervisorReason(event.currentTarget.value)
                    }
                  />
                  <Button
                    loading={actionLoading === "supervisor"}
                    onClick={handleAssignSupervisor}
                    disabled={!selectedAssignmentStudentId || !supervisorId}
                  >
                    Assign Supervisor
                  </Button>
                </Stack>
              </Card>

              <Card withBorder radius="md" padding="md">
                <Stack gap="sm">
                  <Text fw={500}>Assign TA</Text>
                  <Select
                    label="PG Student"
                    placeholder="Choose a student"
                    data={studentOptions}
                    value={selectedAssignmentStudentId}
                    onChange={(value) =>
                      setSelectedAssignmentStudentId(value || "")
                    }
                    searchable
                    nothingFoundMessage="No PG students"
                  />
                  <Select
                    label="Course"
                    placeholder="Choose a course"
                    data={courseOptions}
                    value={taCourseId}
                    onChange={(value) => setTaCourseId(value || "")}
                    searchable
                    nothingFoundMessage="No eligible courses"
                  />
                  <Select
                    label="Faculty"
                    placeholder="Choose a faculty member"
                    data={facultyOptions}
                    value={taFacultyId}
                    onChange={(value) => setTaFacultyId(value || "")}
                    searchable
                    nothingFoundMessage="No eligible faculty"
                  />
                  <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                    <TextInput
                      label="Start Date"
                      type="date"
                      value={taStartDate}
                      onChange={(event) =>
                        setTaStartDate(event.currentTarget.value)
                      }
                    />
                    <TextInput
                      label="End Date"
                      type="date"
                      value={taEndDate}
                      onChange={(event) =>
                        setTaEndDate(event.currentTarget.value)
                      }
                    />
                  </SimpleGrid>
                  <Checkbox
                    label="Requires HOD approval"
                    checked={requiresHodApproval}
                    onChange={(event) =>
                      setRequiresHodApproval(event.currentTarget.checked)
                    }
                  />
                  <Textarea
                    label="Remarks"
                    placeholder="Add optional TA remarks"
                    rows={3}
                    value={taRemarks}
                    onChange={(event) =>
                      setTaRemarks(event.currentTarget.value)
                    }
                  />
                  <Button
                    loading={actionLoading === "ta"}
                    onClick={handleAssignTa}
                    disabled={
                      !selectedAssignmentStudentId ||
                      !taCourseId ||
                      !taFacultyId ||
                      !taStartDate ||
                      !taEndDate
                    }
                  >
                    Assign TA
                  </Button>
                </Stack>
              </Card>
            </SimpleGrid>

            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
              <Card withBorder radius="md" padding="md">
                <Stack gap="sm">
                  <Text fw={500}>Schedule Seminar</Text>
                  <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                    <TextInput
                      label="Scheduled Start"
                      type="datetime-local"
                      value={scheduledStart}
                      onChange={(event) =>
                        setScheduledStart(event.currentTarget.value)
                      }
                    />
                    <TextInput
                      label="Scheduled End"
                      type="datetime-local"
                      value={scheduledEnd}
                      onChange={(event) =>
                        setScheduledEnd(event.currentTarget.value)
                      }
                    />
                  </SimpleGrid>
                  <TextInput
                    label="Venue"
                    placeholder="Enter venue"
                    value={venue}
                    onChange={(event) => setVenue(event.currentTarget.value)}
                  />
                  <MultiSelect
                    label="Panel Faculty"
                    placeholder="Select one or more panel members"
                    data={panelFacultyOptions}
                    value={panelFacultyIds}
                    onChange={setPanelFacultyIds}
                    searchable
                    nothingFoundMessage="No faculty"
                  />
                  <Text size="xs" c="dimmed">
                    Venue and panel conflicts are checked against already
                    scheduled seminars and shown in a pop-up if blocked.
                  </Text>
                  <Button
                    loading={actionLoading === "schedule"}
                    onClick={handleScheduleSeminar}
                    disabled={selectedSeminar?.status !== "requested"}
                  >
                    Schedule Seminar
                  </Button>
                </Stack>
              </Card>

              <Card withBorder radius="md" padding="md">
                <Stack gap="sm">
                  <Text fw={500}>Close Seminar Workflow</Text>
                  <Alert color="gray">
                    Current status:{" "}
                    <strong>
                      {selectedSeminar?.status || "No seminar selected"}
                    </strong>
                  </Alert>
                  <Textarea
                    label="Evaluation Notes"
                    placeholder="Add evaluation notes before finalizing"
                    rows={5}
                    value={evaluationNotes}
                    onChange={(event) =>
                      setEvaluationNotes(event.currentTarget.value)
                    }
                  />
                  <Group grow>
                    <Button
                      variant="light"
                      loading={actionLoading === "complete"}
                      onClick={handleCompleteSeminar}
                      disabled={selectedSeminar?.status !== "scheduled"}
                    >
                      Mark Completed
                    </Button>
                    <Button
                      color="green"
                      loading={actionLoading === "evaluate"}
                      onClick={handleEvaluateSeminar}
                      disabled={selectedSeminar?.status !== "completed"}
                    >
                      Evaluate Seminar
                    </Button>
                  </Group>
                </Stack>
              </Card>
            </SimpleGrid>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}

export default SeminarRequest;
