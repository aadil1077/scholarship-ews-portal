import { useState } from "react";

function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! How can I help you?",
    },
  ]);

  const handleQuestion = (question) => {
    let answer = "";

    if (question === "How to apply?") {
      answer =
        "Fill the application form, upload documents and submit for review.";
    }

    if (question === "Required documents?") {
      answer =
        "Income Certificate, Aadhaar Card, Marksheet and Bank Passbook.";
    }

    if (question === "What is EWS?") {
      answer =
        "EWS stands for Economically Weaker Section Certificate.";
    }

    setMessages([
      ...messages,
      { sender: "user", text: question },
      { sender: "bot", text: answer },
    ]);
  };

  return (
    <>
      {/* Floating Button */}

      <button
        onClick={() => setOpen(!open)}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          background: "#2563eb",
          color: "white",
          border: "none",
          padding: "15px 20px",
          borderRadius: "50px",
          cursor: "pointer",
          zIndex: 1000,
        }}
      >
        💬 Ask AI Assistant
      </button>

      {/* Chat Box */}

      {open && (
        <div
          style={{
            position: "fixed",
            bottom: "80px",
            right: "20px",
            width: "320px",
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
            padding: "15px",
            zIndex: 1000,
          }}
        >
          <h3>AI Assistant</h3>

          <div
            style={{
              height: "250px",
              overflowY: "auto",
              marginBottom: "10px",
            }}
          >
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  marginBottom: "10px",
                  textAlign:
                    msg.sender === "user"
                      ? "right"
                      : "left",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    background:
                      msg.sender === "user"
                        ? "#dbeafe"
                        : "#f3f4f6",
                  }}
                >
                  {msg.text}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() =>
              handleQuestion("How to apply?")
            }
            style={{ margin: "4px" }}
          >
            How to apply?
          </button>

          <button
            onClick={() =>
              handleQuestion(
                "Required documents?"
              )
            }
            style={{ margin: "4px" }}
          >
            Required documents?
          </button>

          <button
            onClick={() =>
              handleQuestion("What is EWS?")
            }
            style={{ margin: "4px" }}
          >
            What is EWS?
          </button>
        </div>
      )}
    </>
  );
}

export default AIChatbot;