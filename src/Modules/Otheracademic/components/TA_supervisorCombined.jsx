import { useState } from "react";
import { Card, SegmentedControl, Stack, Text } from "@mantine/core";
import AssistantshipForm from "./TA_supervisor";
import AssistantshipStatus from "./TA_supervisorStatus";

function AssistantshipCombined() {
  const [tab, setTab] = useState(0);

  return (
    <Stack gap="lg">
      <Card
        withBorder
        radius="lg"
        padding="lg"
        style={{
          background: "linear-gradient(135deg, #f8fbff 0%, #ffffff 100%)",
          borderColor: "#d7e3f4",
        }}
      >
        <Stack gap="sm" align="center">
          <Text fw={700} size="xl" c="#1d3557">
            Assistantship Workflow
          </Text>
          <Text c="dimmed" size="sm" ta="center" maw={620}>
            Submit your claim, track review progress, and complete the final
            student verification from one place.
          </Text>
          <SegmentedControl
            radius="xl"
            size="md"
            value={String(tab)}
            onChange={(value) => setTab(Number(value))}
            data={[
              { label: "Assistantship Form", value: "0" },
              { label: "Assistantship Status", value: "1" },
            ]}
            styles={{
              root: {
                backgroundColor: "#eaf2fb",
                border: "1px solid #d7e3f4",
                width: "100%",
                maxWidth: "420px",
              },
              indicator: {
                backgroundColor: "#2f80ed",
              },
              labelActive: {
                color: "#ffffff",
              },
            }}
          />
        </Stack>
      </Card>

      {tab === 0 ? <AssistantshipForm /> : <AssistantshipStatus />}
    </Stack>
  );
}

export default AssistantshipCombined;
