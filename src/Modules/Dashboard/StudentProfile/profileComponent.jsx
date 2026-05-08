import PropTypes from "prop-types";
import { Table, Text, Flex, Divider } from "@mantine/core";

function ProfileComponent({ data }) {
  const user = data?.current?.[0]?.user || {};
  const profile = data?.profile || {};
  const departmentName = profile?.department?.name || "N/A";
  const fullName = `${user?.first_name || ""} ${user?.last_name || ""}`.trim();

  return (
    <Flex
      w={{ base: "100%", sm: "60%" }}
      p="md"
      gap="md"
      style={{ border: "1px solid lightgray", borderRadius: "5px" }}
      direction="column"
      justify="space-evenly"
    >
      <Flex
        w="100%"
        p="md"
        direction="column"
        style={{ border: "1px solid lightgray", borderRadius: "5px" }}
      >
        <Text fw={600} size="1.2rem">
          Student Profile
        </Text>
        <Divider my="sm" />
        <Table striped highlightOnHover withTableBorder withColumnBorders>
          <Table.Tbody>
            <Table.Tr>
              <Table.Td fw={500}>Full Name</Table.Td>
              <Table.Td>{fullName || user?.username || "N/A"}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td fw={500}>Username</Table.Td>
              <Table.Td>{user?.username || "N/A"}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td fw={500}>Roll Number</Table.Td>
              <Table.Td>{profile?.roll_no || "N/A"}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td fw={500}>Branch</Table.Td>
              <Table.Td>{departmentName}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td fw={500}>Semester</Table.Td>
              <Table.Td>{data?.semester_no || "N/A"}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td fw={500}>Role</Table.Td>
              <Table.Td>{profile?.role || "N/A"}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td fw={500}>Email</Table.Td>
              <Table.Td>{user?.email || "N/A"}</Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Flex>
    </Flex>
  );
}

ProfileComponent.propTypes = {
  data: PropTypes.shape({
    semester_no: PropTypes.number,
    current: PropTypes.arrayOf(
      PropTypes.shape({
        user: PropTypes.shape({
          first_name: PropTypes.string,
          last_name: PropTypes.string,
          username: PropTypes.string,
          email: PropTypes.string,
        }),
      }),
    ),
    profile: PropTypes.shape({
      roll_no: PropTypes.string,
      role: PropTypes.string,
      department: PropTypes.shape({
        name: PropTypes.string,
      }),
    }),
  }),
};

export default ProfileComponent;
