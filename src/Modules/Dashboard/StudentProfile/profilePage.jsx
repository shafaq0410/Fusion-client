import { Stack, Text, Card, Image, Flex, Box, Button } from "@mantine/core";
import { useState, useEffect } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import CustomBreadcrumbs from "../../../components/Breadcrumbs";
import ModuleTabs from "../../../components/moduleTabs";
import avatarImage from "../../../assets/avatar.png";
import ProfileComponent from "./profileComponent";
import { getProfileDataRoute } from "../../../routes/dashboardRoutes";

function InfoCard({ data, isEditable }) {
  return (
    <Card withBorder shadow="sm" radius="md" w={300}>
      <Card.Section>
        <Image src={avatarImage} h={300} />
      </Card.Section>

      <Card.Section pl="md" mt="sm">
        <Text fw={500} size="md">
          {data.current?.[0]?.user?.first_name ||
            data.current?.[0]?.user?.username ||
            "N/A"}
        </Text>
        <Text fw={500} size="md" c="dimmed">
          {data.current?.[0]?.user?.username || "N/A"}
        </Text>
      </Card.Section>
      <Card.Section pl="md" mt="sm">
        <Text fw={500} size="md">
          {data.profile?.department?.name || "N/A"}
        </Text>
        <Text fw={500} size="md">
          Sem - {data.semester_no || "N/A"}
        </Text>
      </Card.Section>
      <Text mt="xs" c="dimmed" size="sm">
        Student
      </Text>

      {/* Conditionally render the "Edit Profile" button */}
      {isEditable && (
        <Button mt="md" variant="light" color="blue">
          Edit Profile
        </Button>
      )}
    </Card>
  );
}

function Profile({ connectionRoute }) {
  const [activeTab, setActiveTab] = useState("0");
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiURL = connectionRoute || getProfileDataRoute;

  useEffect(() => {
    async function fetchProfile() {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Please login to view profile.");
        setLoading(false);
        return;
      }
      try {
        const response = await axios.get(apiURL, {
          headers: { Authorization: `Token ${token}` },
        });
        setProfileData(response.data);
      } catch (err) {
        setError("Error fetching profile data.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [apiURL]);

  console.log(profileData);

  const tabItems = [{ title: "Profile" }];
  const tabToDisplay = [
    <ProfileComponent data={profileData} isEditable={!connectionRoute} />,
  ];

  if (loading) return <p>Loading profile...</p>;
  if (error) return <p>{error}</p>;

  return (
    <Stack>
      <CustomBreadcrumbs />
      <ModuleTabs
        tabs={tabItems}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        badges={[]}
      />
      <Flex
        align="flex-start"
        justify="space-evenly"
        pr={{ base: "0rem", sm: "2rem" }}
        mt="1rem"
      >
        {tabToDisplay[activeTab]}
        <Box visibleFrom="sm">
          {/* Pass the isEditable prop based on the connectionRoute */}
          <InfoCard data={profileData} isEditable={!connectionRoute} />
        </Box>
      </Flex>
    </Stack>
  );
}

InfoCard.propTypes = {
  data: PropTypes.shape({
    semester_no: PropTypes.number,
    current: PropTypes.arrayOf(
      PropTypes.shape({
        user: PropTypes.shape({
          first_name: PropTypes.string,
          username: PropTypes.string,
        }),
      }),
    ),
    profile: PropTypes.shape({
      department: PropTypes.shape({
        name: PropTypes.string,
      }),
    }),
  }).isRequired,
  isEditable: PropTypes.bool.isRequired,
};

Profile.propTypes = {
  connectionRoute: PropTypes.string,
};

export default Profile;
