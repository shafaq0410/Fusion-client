import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Group,
  Loader,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
} from "@mantine/core";
import axios from "axios";
import {
  PG_Supervisor_Assignment_Create,
  PG_Supervisor_Assignment_List,
  PG_TA_Assignment_Create,
  PG_Workflow_Options,
} from "../../routes/otheracademicRoutes";

function PGAssignmentFeature() {
  const [workflowOptions, setWorkflowOptions] = useState({
    pgStudents: [],
    faculty: [],
    courses: [],
  });
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [supervisorId, setSupervisorId] = useState("");
  const [supervisorReason, setSupervisorReason] = useState("");
  const [taCourseId, setTaCourseId] = useState("");
  const [taStartDate, setTaStartDate] = useState("");
  const [taEndDate, setTaEndDate] = useState("");
  const [requiresHodApproval, setRequiresHodApproval] = useState(false);
  const [taRemarks, setTaRemarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackColor, setFeedbackColor] = useState("blue");
  const [supervisorAssignments, setSupervisorAssignments] = useState([]);

  const authToken = localStorage.getItem("authToken");
  const todayIso = new Date().toISOString().split("T")[0];

  const getHeaders = () => ({
    Authorization: `Token ${authToken}`,
    "Content-Type": "application/json",
  });

  const showFeedback = (message, color = "blue") => {
    setFeedback(message);
    setFeedbackColor(color);
  };

  const explainAssignmentError = (message) => {
    const value = message || "Assignment failed.";
    const lowered = value.toLowerCase();
    if (lowered.includes("overlapping")) {
      return `${value} The student already has a TA assignment in that date window.`;
    }
    if (
      lowered.includes("same department") ||
      lowered.includes("student's department")
    ) {
      return `${value} Pick a course and supervisor from the same department as the selected student.`;
    }
    if (lowered.includes("workload limit exceeded")) {
      return `${value} Choose another supervisor because this supervisor has reached the active assignment limit.`;
    }
    return value;
  };

  const fetchWorkflowOptions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(PG_Workflow_Options, {
        headers: getHeaders(),
      });
      setWorkflowOptions({
        pgStudents: response.data?.pg_students || [],
        faculty: response.data?.faculty || [],
        courses: response.data?.courses || [],
      });
    } catch (error) {
      const message =
        error?.response?.data?.error ||
        "Failed to load PG / PhD assignment options.";
      showFeedback(message, "red");
      setWorkflowOptions({ pgStudents: [], faculty: [], courses: [] });
    } finally {
      setLoading(false);
    }
  };

  const fetchSupervisorAssignments = async (studentId = selectedStudentId) => {
    if (!studentId) {
      setSupervisorAssignments([]);
      return;
    }

    try {
      const response = await axios.get(PG_Supervisor_Assignment_List, {
        headers: getHeaders(),
        params: { student_id: Number(studentId) },
      });
      setSupervisorAssignments(response.data?.data || []);
    } catch (error) {
      const message =
        error?.response?.data?.error ||
        "Failed to load supervisor assignment records.";
      showFeedback(message, "red");
      setSupervisorAssignments([]);
    }
  };

  useEffect(() => {
    fetchWorkflowOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedStudentId && workflowOptions.pgStudents.length > 0) {
      setSelectedStudentId(String(workflowOptions.pgStudents[0].id));
    }
  }, [selectedStudentId, workflowOptions.pgStudents]);

  useEffect(() => {
    fetchSupervisorAssignments(selectedStudentId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStudentId]);

  const selectedStudent = useMemo(
    () =>
      workflowOptions.pgStudents.find(
        (student) => String(student.id) === String(selectedStudentId),
      ) || null,
    [workflowOptions.pgStudents, selectedStudentId],
  );

  const selectedDepartment = (selectedStudent?.department || "")
    .trim()
    .toLowerCase();

  const eligibleFaculty = useMemo(() => {
    if (!selectedDepartment) return workflowOptions.faculty;
    return workflowOptions.faculty.filter(
      (faculty) =>
        (faculty.department || "").trim().toLowerCase() === selectedDepartment,
    );
  }, [workflowOptions.faculty, selectedDepartment]);

  const eligibleCourses = useMemo(() => {
    if (!selectedDepartment) return workflowOptions.courses;
    return workflowOptions.courses.filter(
      (course) =>
        (course.department || "").trim().toLowerCase() === selectedDepartment,
    );
  }, [workflowOptions.courses, selectedDepartment]);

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

  const handleAssignSupervisor = async () => {
    if (!selectedStudentId || !supervisorId) {
      showFeedback(
        "Choose a PG / PhD student and a supervisor before assigning.",
        "yellow",
      );
      return;
    }

    try {
      setActionLoading("supervisor");
      setFeedback("");
      await axios.post(
        PG_Supervisor_Assignment_Create,
        {
          student_id: Number(selectedStudentId),
          supervisor_id: Number(supervisorId),
          reason: supervisorReason.trim(),
        },
        { headers: getHeaders() },
      );
      setSupervisorReason("");
      showFeedback("Supervisor assigned successfully.", "green");
      await fetchWorkflowOptions();
      await fetchSupervisorAssignments(selectedStudentId);
    } catch (error) {
      const message = explainAssignmentError(
        error?.response?.data?.error || "Failed to assign supervisor.",
      );
      showFeedback(message, "red");
    } finally {
      setActionLoading("");
    }
  };

  const handleAssignTa = async () => {
    if (!selectedStudentId || !taCourseId || !taStartDate || !taEndDate) {
      showFeedback(
        "Choose the student, course, and both TA dates before assigning.",
        "yellow",
      );
      return;
    }

    try {
      setActionLoading("ta");
      setFeedback("");
      await axios.post(
        PG_TA_Assignment_Create,
        {
          student_id: Number(selectedStudentId),
          course_id: Number(taCourseId),
          start_date: taStartDate,
          end_date: taEndDate,
          requires_hod_approval: requiresHodApproval,
          remarks: taRemarks.trim(),
        },
        { headers: getHeaders() },
      );
      setTaRemarks("");
      setTaStartDate("");
      setTaEndDate("");
      setRequiresHodApproval(false);
      showFeedback("TA assignment created successfully.", "green");
      await fetchWorkflowOptions();
    } catch (error) {
      const message = explainAssignmentError(
        error?.response?.data?.error || "Failed to assign TA course.",
      );
      showFeedback(message, "red");
    } finally {
      setActionLoading("");
    }
  };

  if (loading) {
    return (
      <Group justify="center" py="xl">
        <Loader />
      </Group>
    );
  }

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Stack gap="lg">
        <div>
          <Text fw={600} size="lg">
            TA And Supervisor Assignment
          </Text>
          <Text c="dimmed" size="sm">
            Department Admin can assign TA courses and supervisors to PG / PhD
            students here.
          </Text>
        </div>

        {feedback && (
          <Alert
            color={feedbackColor}
            onClose={() => setFeedback("")}
            withCloseButton
          >
            {feedback}
          </Alert>
        )}

        <Select
          label="PG / PhD Student"
          placeholder="Choose a PG / PhD student"
          data={studentOptions}
          value={selectedStudentId}
          onChange={(value) => setSelectedStudentId(value || "")}
          searchable
          nothingFoundMessage="No PG / PhD students"
        />

        {selectedStudent ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="sm">
            <Card withBorder radius="md" padding="sm">
              <Text size="xs" c="dimmed">
                Student
              </Text>
              <Text fw={500} mt="xs">
                {selectedStudent.name}
              </Text>
              <Text size="sm" c="dimmed">
                {selectedStudent.username}
              </Text>
            </Card>
            <Card withBorder radius="md" padding="sm">
              <Text size="xs" c="dimmed">
                Roll Number
              </Text>
              <Text fw={500} mt="xs">
                {selectedStudent.roll_no || "-"}
              </Text>
            </Card>
            <Card withBorder radius="md" padding="sm">
              <Text size="xs" c="dimmed">
                Department
              </Text>
              <Text fw={500} mt="xs">
                {selectedStudent.department || "-"}
              </Text>
            </Card>
            <Card withBorder radius="md" padding="sm">
              <Text size="xs" c="dimmed">
                Current Supervisor
              </Text>
              <Text fw={500} mt="xs">
                {selectedStudent.active_supervisor_assignment
                  ?.supervisor_name || "Not assigned"}
              </Text>
            </Card>
            <Card withBorder radius="md" padding="sm">
              <Text size="xs" c="dimmed">
                Current TA Course
              </Text>
              <Text fw={500} mt="xs">
                {selectedStudent.active_ta_assignment?.course_code ||
                  "Not assigned"}
              </Text>
              <Text size="sm" c="dimmed">
                {selectedStudent.active_ta_assignment?.course_name || ""}
              </Text>
            </Card>
            <Card withBorder radius="md" padding="sm">
              <Text size="xs" c="dimmed">
                TA Date Window
              </Text>
              <Text fw={500} mt="xs">
                {selectedStudent.active_ta_assignment
                  ? `${selectedStudent.active_ta_assignment.start_date} to ${selectedStudent.active_ta_assignment.end_date}`
                  : "-"}
              </Text>
            </Card>
            <Card withBorder radius="md" padding="sm">
              <Text size="xs" c="dimmed">
                Assignment Rule
              </Text>
              <Text fw={500} mt="xs">
                Same department only
              </Text>
              <Text size="sm" c="dimmed">
                Course and supervisor options are filtered to this student’s
                department.
              </Text>
            </Card>
          </SimpleGrid>
        ) : (
          <Alert color="blue">
            Choose a PG / PhD student to see details and current assignments.
          </Alert>
        )}

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          <Card withBorder radius="md" padding="md">
            <Stack gap="sm">
              <Text fw={500}>Assign Supervisor</Text>
              <Select
                label="Supervisor"
                placeholder="Choose supervisor"
                data={facultyOptions}
                value={supervisorId}
                onChange={(value) => setSupervisorId(value || "")}
                searchable
                nothingFoundMessage="No eligible supervisors"
              />
              <Text size="xs" c="dimmed">
                Only faculty from the selected student’s department can be
                assigned here.
              </Text>
              <Textarea
                label="Reason"
                placeholder="Optional reason for assignment"
                rows={3}
                value={supervisorReason}
                onChange={(event) =>
                  setSupervisorReason(event.currentTarget.value)
                }
              />
              <Button
                loading={actionLoading === "supervisor"}
                onClick={handleAssignSupervisor}
              >
                Assign Supervisor
              </Button>
            </Stack>
          </Card>

          <Card withBorder radius="md" padding="md">
            <Stack gap="sm">
              <Text fw={500}>Assign TA Course</Text>
              <Select
                label="Course"
                placeholder="Choose course"
                data={courseOptions}
                value={taCourseId}
                onChange={(value) => setTaCourseId(value || "")}
                searchable
                nothingFoundMessage="No eligible courses"
              />
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                <TextInput
                  label="Start Date"
                  type="date"
                  min={todayIso}
                  value={taStartDate}
                  onChange={(event) =>
                    setTaStartDate(event.currentTarget.value)
                  }
                />
                <TextInput
                  label="End Date"
                  type="date"
                  min={taStartDate || todayIso}
                  value={taEndDate}
                  onChange={(event) => setTaEndDate(event.currentTarget.value)}
                />
              </SimpleGrid>
              <Checkbox
                label="Requires HoD approval"
                checked={requiresHodApproval}
                onChange={(event) =>
                  setRequiresHodApproval(event.currentTarget.checked)
                }
              />
              <Textarea
                label="Remarks"
                placeholder="Optional note for TA assignment"
                rows={3}
                value={taRemarks}
                onChange={(event) => setTaRemarks(event.currentTarget.value)}
              />
              <Button loading={actionLoading === "ta"} onClick={handleAssignTa}>
                Assign TA Course
              </Button>
            </Stack>
          </Card>
        </SimpleGrid>

        <Card withBorder radius="md" padding="md">
          <Stack gap="sm">
            <div>
              <Text fw={500}>Recorded Supervisor Assignments</Text>
              <Text size="sm" c="dimmed">
                Department Admin assignments are stored here for the selected PG
                / PhD student.
              </Text>
            </div>

            {!selectedStudent ? (
              <Alert color="blue">
                Choose a student to view supervisor assignment records.
              </Alert>
            ) : supervisorAssignments.length === 0 ? (
              <Alert color="gray">
                No supervisor assignment has been recorded for this student yet.
              </Alert>
            ) : (
              <Stack gap="sm">
                {supervisorAssignments.map((assignment) => (
                  <Card key={assignment.id} withBorder radius="md" padding="sm">
                    <SimpleGrid cols={{ base: 1, sm: 2, lg: 5 }} spacing="sm">
                      <div>
                        <Text size="xs" c="dimmed">
                          Supervisor
                        </Text>
                        <Text fw={500}>{assignment.supervisor_name}</Text>
                        <Text size="sm" c="dimmed">
                          {assignment.supervisor_username}
                        </Text>
                      </div>
                      <div>
                        <Text size="xs" c="dimmed">
                          Assigned By
                        </Text>
                        <Text fw={500}>{assignment.assigned_by || "-"}</Text>
                        <Text size="sm" c="dimmed">
                          {assignment.assigned_by_username || ""}
                        </Text>
                      </div>
                      <div>
                        <Text size="xs" c="dimmed">
                          Status
                        </Text>
                        <Text fw={500}>
                          {assignment.is_active ? "Active" : "Inactive"}
                        </Text>
                        <Text size="sm" c="dimmed">
                          {assignment.is_primary
                            ? "Primary supervisor"
                            : "Secondary supervisor"}
                        </Text>
                      </div>
                      <div>
                        <Text size="xs" c="dimmed">
                          Started
                        </Text>
                        <Text fw={500}>
                          {assignment.started_at
                            ? new Date(assignment.started_at).toLocaleString()
                            : "-"}
                        </Text>
                        <Text size="sm" c="dimmed">
                          {assignment.ended_at
                            ? `Ended: ${new Date(assignment.ended_at).toLocaleString()}`
                            : "Current assignment"}
                        </Text>
                      </div>
                      <div>
                        <Text size="xs" c="dimmed">
                          Reason
                        </Text>
                        <Text fw={500}>{assignment.reason || "-"}</Text>
                      </div>
                    </SimpleGrid>
                  </Card>
                ))}
              </Stack>
            )}
          </Stack>
        </Card>
      </Stack>
    </Card>
  );
}

export default PGAssignmentFeature;
