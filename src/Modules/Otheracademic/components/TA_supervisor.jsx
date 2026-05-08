import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  TextInput,
  Select,
  FileInput,
  Button,
  Paper,
  Title,
  Grid,
  Text,
  Group,
  Alert,
} from "@mantine/core";
import {
  Assistantship_Approvers,
  Assistantship_Form_Submit,
} from "../../../routes/otheracademicRoutes";

export default function AssistantshipForm() {
  const [formData, setFormData] = useState({
    discipline: "",
    date_from: "",
    date_to: "",
    bank_account_no: "",
    signature: null,
    applicability: "",
    thesis_supervisor: "",
    date_applied: new Date().toISOString().split("T")[0], // Default to today's date
    hod: "",
  });
  const [approvers, setApprovers] = useState({
    hods: [],
    thesis_supervisors: [],
  });
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const fetchApprovers = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get(Assistantship_Approvers, {
          headers: authToken ? { Authorization: `Token ${authToken}` } : {},
        });
        const nextApprovers = {
          hods: response.data?.hods || [],
          thesis_supervisors: response.data?.thesis_supervisors || [],
        };
        setApprovers(nextApprovers);
        setFormData((current) => ({
          ...current,
          thesis_supervisor:
            nextApprovers.thesis_supervisors.length === 1
              ? nextApprovers.thesis_supervisors[0].name
              : current.thesis_supervisor,
          hod:
            nextApprovers.hods.length === 1
              ? nextApprovers.hods[0].name
              : current.hod,
        }));
      } catch (error) {
        console.error("Failed to load assistantship approvers:", error);
      }
    };

    fetchApprovers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    console.log("Submitting form...");

    // Check for missing required fields
    const requiredFields = [
      "discipline",
      "date_from",
      "date_to",
      "bank_account_no",
      "signature",
      "applicability",
      "thesis_supervisor",
      "hod",
    ];
    const missingField = requiredFields.find((field) => !formData[field]);
    if (missingField) {
      setFeedback({
        color: "red",
        message: `Please complete the ${missingField.replace(/_/g, " ")} field before submitting.`,
      });
      return;
    }

    const form = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        form.append(key, value);
      }
    });

    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      console.error("No auth token found");
      setFeedback({
        color: "red",
        message:
          "Your session was not found. Please log in again before submitting.",
      });
      return;
    }

    try {
      const response = await axios.post(Assistantship_Form_Submit, form, {
        headers: {
          Authorization: `Token ${authToken}`,
        },
      });
      setFeedback({
        color: "green",
        message:
          response.data.message ||
          "Your assistantship form was submitted successfully.",
      });
    } catch (error) {
      console.error("Assistantship submit failed:", error);
      const serverError =
        error?.response?.data?.error ||
        error?.response?.data?.details ||
        error?.response?.data?.message ||
        `Request failed with status ${error?.response?.status || "unknown"}`;
      setFeedback({
        color: "red",
        message: `We could not submit the form. ${serverError}`,
      });
    }
  };

  return (
    <Paper
      shadow="sm"
      radius="md"
      p="xl"
      withBorder
      mx="auto"
      style={{ maxWidth: 800 }}
    >
      <Title order={3} ta="center" mb="lg" c="#1d3557">
        Assistantship Form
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

      <form onSubmit={handleSubmit}>
        <Grid gutter="md">
          <Grid.Col span={6}>
            <TextInput
              label="Discipline"
              placeholder="Enter your discipline"
              name="discipline"
              value={formData.discipline}
              onChange={handleChange}
              required
              radius="md"
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Date From"
              type="date"
              name="date_from"
              value={formData.date_from}
              onChange={handleChange}
              required
              radius="md"
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Date To"
              type="date"
              name="date_to"
              value={formData.date_to}
              onChange={handleChange}
              required
              radius="md"
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Bank Account Number"
              placeholder="Enter account number"
              name="bank_account_no"
              value={formData.bank_account_no}
              onChange={handleChange}
              required
              radius="md"
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <FileInput
              label="Signature"
              placeholder="Upload signature image"
              accept="image/png,image/jpeg"
              onChange={(file) => setFormData({ ...formData, signature: file })}
              required
              radius="md"
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Applicability"
              placeholder="Enter applicability"
              name="applicability"
              value={formData.applicability}
              onChange={handleChange}
              required
              radius="md"
            />
          </Grid.Col>

          <Grid.Col span={12}>
            <Select
              label="Thesis Supervisor"
              placeholder="Select Supervisor"
              data={approvers.thesis_supervisors.map((s) => ({
                value: s.name,
                label: s.name,
              }))}
              value={formData.thesis_supervisor}
              onChange={(val) =>
                setFormData({ ...formData, thesis_supervisor: val })
              }
              required
              disabled={approvers.thesis_supervisors.length === 1}
              radius="md"
            />
            {approvers.thesis_supervisors.length === 1 && (
              <Text size="xs" c="dimmed" mt={4}>
                Only the department-assigned supervisor is available for this
                student.
              </Text>
            )}
          </Grid.Col>

          <Grid.Col span={12}>
            <Select
              label="Head of Department (HOD)"
              placeholder="Select HOD"
              data={approvers.hods.map((h) => ({
                value: h.name,
                label: h.name,
              }))}
              value={formData.hod}
              onChange={(val) => setFormData({ ...formData, hod: val })}
              required
              disabled={approvers.hods.length === 1}
              radius="md"
            />
            {approvers.hods.length === 1 && (
              <Text size="xs" c="dimmed" mt={4}>
                Only the selected student's department HoD is available here.
              </Text>
            )}
          </Grid.Col>
        </Grid>

        <Group position="center" mt="xl">
          <Button type="submit" size="md" radius="xl" color="indigo" fullWidth>
            Submit Application
          </Button>
        </Group>
      </form>
    </Paper>
  );
}
