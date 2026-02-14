import React from "react";
import { useState } from "react";
import { Table, Drawer } from "antd";
import { useAppSelector } from "../store/hooks";

const InterviewerTab: React.FC = () => {
  const interviews = useAppSelector((state) => state.interviews.records);
  const [selectedInterview, setSelectedInterview] = useState<any>(null);

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => new Date(date).toLocaleString(),
    },
  ];

  return (
    <div>
      <h2>Interviewer Dashboard</h2>
      <Table
        columns={columns}
        dataSource={interviews}
        rowKey="id"
        onRow={(record) => ({
          onClick: () => setSelectedInterview(record),
        })}
      />
      <Drawer
        title="Interview Details"
        open={!!selectedInterview}
        onClose={() => setSelectedInterview(null)}
        width={650}
      >
        {selectedInterview && (
          <>
            <p>
              <strong>Name:</strong> {selectedInterview.name}
            </p>
            <p>
              <strong>Email:</strong> {selectedInterview.email}
            </p>
            <p>
              <strong>Final Score:</strong> {selectedInterview.finalScore}/10
            </p>

            <h3>AI Summary</h3>
            <p>{selectedInterview.summary}</p>

            <h3>Questions & Answers</h3>

            {selectedInterview.evaluatedAnswers?.map(
              (qa: any, index: number) => (
                <div
                  key={index}
                  style={{
                    marginBottom: 16,
                    padding: 12,
                    border: "1px solid #eee",
                    borderRadius: 8,
                  }}
                >
                  <p>
                    <strong>Q{index + 1}:</strong> {qa.question}
                  </p>
                  <p>
                    <strong>Answer:</strong> {qa.answer}
                  </p>
                  <p>
                    <strong>Score:</strong> {qa.score}/10
                  </p>
                  <p>
                    <strong>Feedback:</strong> {qa.feedback}
                  </p>
                </div>
              ),
            )}
          </>
        )}
      </Drawer>
    </div>
  );
};

export default InterviewerTab;
