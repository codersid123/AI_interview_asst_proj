import React, { useEffect } from "react";
import { Tabs } from "antd";
import IntervieweeTab from "./components/IntervieweeTab";
import InterviewerTab from "./components/InterviewerTab";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { resetInterviewFlow } from "./store/interviewSlice";

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const sessionStatus = useAppSelector(
    (state) => state.interview.sessionStatus,
  );

  useEffect(() => {
    if (sessionStatus === "COMPLETED") {
      dispatch(resetInterviewFlow());
    }
  }, [sessionStatus, dispatch]);
  return (
    <div style={{ padding: "20px" }}>
      <h1>AI Interview Assistant</h1>

      <Tabs
        defaultActiveKey="1"
        items={[
          {
            key: "1",
            label: "Interviewee",
            children: <IntervieweeTab />,
          },
          {
            key: "2",
            label: "Interviewer",
            children: <InterviewerTab />,
          },
        ]}
      />
    </div>
  );
};

export default App;
