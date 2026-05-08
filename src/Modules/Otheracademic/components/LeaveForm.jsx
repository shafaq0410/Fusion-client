import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import PropTypes from "prop-types";
import {
  Button,
  TextInput,
  Select,
  Textarea,
  Grid,
  FileInput,
  Alert,
} from "@mantine/core";
import axios from "axios";
import {
  Leave_Form_Defaults,
  Leave_Form_Submit,
} from "../../../routes/otheracademicRoutes";

function LeaveForm(props) {
  const roll = useSelector((state) => state.user.roll_no);
  const name = useSelector((state) => state.user.username);
  const today = new Date().toISOString().split("T")[0];
  const phoneFields = ["mobileNumber", "parentsMobile", "mobileDuringLeave"];
  const phoneError = "Enter a valid 10 digit number";

  const [formValues, setFormValues] = useState({
    studentName: name || localStorage.getItem("leaveStudentName") || "",
    rollNo: roll || localStorage.getItem("leaveRollNo") || "",
    dateFrom: "",
    dateTo: "",
    leaveType: "",
    documents: null,
    address: "",
    purpose: "",
    hodCredential: "",
    mobileNumber: "",
    parentsMobile: "",
    mobileDuringLeave: "",
    semester: "",
    academicYear: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  const handleChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (phoneFields.includes(field)) {
      setFormErrors((prev) => ({
        ...prev,
        [field]: /^\d{10}$/.test(value) ? null : phoneError,
      }));
    }
  };

  const handlePhoneChange = (field, value) => {
    handleChange(field, value.replace(/\D/g, "").slice(0, 10));
  };

  const validatePhoneNumbers = () => {
    const nextErrors = {};
    phoneFields.forEach((field) => {
      if (!/^\d{10}$/.test(formValues[field])) {
        nextErrors[field] = phoneError;
      }
    });
    setFormErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0;
  };

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    const fetchDefaults = async () => {
      if (!authToken) return;
      try {
        const response = await axios.get(Leave_Form_Defaults, {
          headers: { Authorization: `Token ${authToken}` },
        });
        const defaults = response.data?.data || {};
        setFormValues((prev) => ({
          ...prev,
          studentName: defaults.student_name || prev.studentName,
          rollNo: defaults.roll_no || prev.rollNo,
          hodCredential: defaults.hod_credential || "",
          semester: defaults.semester ? String(defaults.semester) : "",
          academicYear: defaults.academic_year || "",
        }));
      } catch (error) {
        console.error(
          "Error fetching leave defaults:",
          error.response?.data || error,
        );
      }
    };

    fetchDefaults();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!validatePhoneNumbers()) {
      setFeedback({
        color: "red",
        message: "Please enter valid 10 digit phone numbers before submitting.",
      });
      return;
    }
    const authToken = localStorage.getItem("authToken");

    const formData = new FormData();
    formData.append("student_name", formValues.studentName.trim());
    formData.append("roll_no", formValues.rollNo.trim());
    formData.append("name", formValues.studentName.trim());
    formData.append("roll_number", formValues.rollNo.trim());
    formData.append("date_from", formValues.dateFrom);
    formData.append("date_to", formValues.dateTo);
    formData.append("leave_type", formValues.leaveType.toLowerCase());
    if (formValues.documents) {
      formData.append("related_document", formValues.documents);
    }
    formData.append("address", formValues.address);
    formData.append("purpose", formValues.purpose);
    formData.append("mobile_number", formValues.mobileNumber);
    formData.append("parents_mobile", formValues.parentsMobile);
    formData.append("mobile_during_leave", formValues.mobileDuringLeave);
    formData.append("hod_credential", formValues.hodCredential);
    formData.append("semester", formValues.semester);
    formData.append("academic_year", formValues.academicYear);

    try {
      const headers = {
        "Content-Type": "multipart/form-data",
      };

      if (authToken) {
        headers.Authorization = `Token ${authToken}`;
      }

      const response = await axios.post(Leave_Form_Submit, formData, {
        headers,
      });

      localStorage.setItem("leaveRollNo", formValues.rollNo.trim());
      localStorage.setItem("leaveStudentName", formValues.studentName.trim());
      console.log("Form submitted successfully:", response.data);
      setFeedback({
        color: "green",
        message: "Your leave application was submitted successfully.",
      });
      if (props.setTab) {
        props.setTab(1);
      }
    } catch (error) {
      console.error(
        "Error submitting the form:",
        error.response?.data || error,
      );
      setFeedback({
        color: "red",
        message:
          error.response?.data?.error ||
          "We could not submit your leave application. Please review the form and try again.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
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
      <Grid justify="space-around" gutter={{ base: 30 }}>
        <Grid.Col span={5}>
          <TextInput
            label="Roll Number"
            required
            placeholder="Enter your roll number"
            value={formValues.rollNo}
            readOnly
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="Student Name"
            required
            placeholder="Enter your full name"
            value={formValues.studentName}
            readOnly
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="Date From"
            type="date"
            required
            min={today}
            value={formValues.dateFrom}
            onChange={(e) => handleChange("dateFrom", e.target.value)}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="Date To"
            type="date"
            required
            min={formValues.dateFrom || today}
            value={formValues.dateTo}
            onChange={(e) => handleChange("dateTo", e.target.value)}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <Select
            label="Leave Type"
            withAsterisk
            required
            placeholder="Select Leave Type"
            data={["Casual", "Medical", "Earned", "Emergency", "Other"]}
            value={formValues.leaveType}
            onChange={(value) => handleChange("leaveType", value || "")}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <FileInput
            type="file"
            label="Documents"
            placeholder="Choose File"
            value={formValues.documents}
            onChange={(file) => handleChange("documents", file)}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <Textarea
            label="Address"
            placeholder="Enter your address"
            autosize
            minRows={2}
            maxRows={4}
            value={formValues.address}
            onChange={(e) => handleChange("address", e.target.value)}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <Textarea
            label="Purpose"
            required
            placeholder="Enter the purpose of leave"
            autosize
            minRows={2}
            maxRows={4}
            value={formValues.purpose}
            onChange={(e) => handleChange("purpose", e.target.value)}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="HOD (Credential)"
            placeholder="Enter HOD credential"
            value={formValues.hodCredential}
            readOnly
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="Mobile Number"
            required
            placeholder="Enter your mobile number"
            inputMode="numeric"
            maxLength={10}
            value={formValues.mobileNumber}
            error={formErrors.mobileNumber}
            onChange={(e) => handlePhoneChange("mobileNumber", e.target.value)}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="Parents Mobile Number"
            required
            placeholder="Enter your parents' mobile number"
            inputMode="numeric"
            maxLength={10}
            value={formValues.parentsMobile}
            error={formErrors.parentsMobile}
            onChange={(e) => handlePhoneChange("parentsMobile", e.target.value)}
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="Mobile Number During Leave"
            required
            placeholder="Enter your mobile number during leave"
            inputMode="numeric"
            maxLength={10}
            value={formValues.mobileDuringLeave}
            error={formErrors.mobileDuringLeave}
            onChange={(e) =>
              handlePhoneChange("mobileDuringLeave", e.target.value)
            }
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <Select
            label="Semester"
            required
            placeholder="Enter your current semester"
            data={[
              { value: "1", label: "Semester 1" },
              { value: "2", label: "Semester 2" },
              { value: "3", label: "Semester 3" },
              { value: "4", label: "Semester 4" },
              { value: "5", label: "Semester 5" },
              { value: "6", label: "Semester 6" },
              { value: "7", label: "Semester 7" },
              { value: "8", label: "Semester 8" },
            ]}
            value={formValues.semester}
            readOnly
            disabled
          />
        </Grid.Col>

        <Grid.Col span={5}>
          <TextInput
            label="Academic Year"
            required
            placeholder="Enter academic year"
            value={formValues.academicYear}
            readOnly
          />
        </Grid.Col>

        <Grid.Col span={12}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "10px",
            }}
          >
            <Button type="submit" mt="md" style={{ marginBottom: "20px" }}>
              Submit
            </Button>
          </div>
        </Grid.Col>
      </Grid>
    </form>
  );
}

LeaveForm.propTypes = {
  setTab: PropTypes.func.isRequired,
};

export default LeaveForm;
