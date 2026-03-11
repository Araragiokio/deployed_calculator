import React, { useState, useEffect, useCallback } from "react";

const BUTTONS = [
  ["C", "±", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["0", ".", "⌫", "="],
];

const isOperator = (val) => ["÷", "×", "−", "+"].includes(val);

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [history, setHistory] = useState([]);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const evaluate = useCallback((expr) => {
    try {
      const sanitized = expr
        .replace(/÷/g, "/")
        .replace(/×/g, "*")
        .replace(/−/g, "-");
      const result = Function('"use strict"; return (' + sanitized + ")")();
      if (!isFinite(result)) return "Error";
      return parseFloat(result.toFixed(10)).toString();
    } catch {
      return "Error";
    }
  }, []);

  const handleInput = useCallback(
    (val) => {
      if (val === "C") {
        setDisplay("0");
        setExpression("");
        setJustEvaluated(false);
        return;
      }

      if (val === "⌫") {
        if (justEvaluated) {
          setDisplay("0");
          setExpression("");
          setJustEvaluated(false);
          return;
        }
        const newDisplay = display.length > 1 ? display.slice(0, -1) : "0";
        setDisplay(newDisplay);
        setExpression((prev) => (prev.length > 1 ? prev.slice(0, -1) : ""));
        return;
      }

      if (val === "=") {
        if (!expression) return;
        const fullExpr = expression + (isOperator(expression.slice(-1)) ? display : "");
        const fullCalc = expression.includes(display)
          ? expression
          : expression + display;
        const result = evaluate(fullCalc);
        const historyEntry = `${fullCalc} = ${result}`;
        setHistory((prev) => [historyEntry, ...prev.slice(0, 19)]);
        setDisplay(result);
        setExpression("");
        setJustEvaluated(true);
        return;
      }

      if (val === "±") {
        const toggled = display.startsWith("-")
          ? display.slice(1)
          : "-" + display;
        setDisplay(toggled);
        return;
      }

      if (val === "%") {
        const percent = (parseFloat(display) / 100).toString();
        setDisplay(percent);
        return;
      }

      if (isOperator(val)) {
        setExpression(
          justEvaluated ? display + val : expression + display + val
        );
        setDisplay("0");
        setJustEvaluated(false);
        return;
      }

      // Number or dot
      if (justEvaluated) {
        setDisplay(val === "." ? "0." : val);
        setExpression("");
        setJustEvaluated(false);
        return;
      }

      if (val === "." && display.includes(".")) return;
      setDisplay(display === "0" && val !== "." ? val : display + val);
    },
    [display, expression, justEvaluated, evaluate]
  );

  // Keyboard support
  useEffect(() => {
    const keyMap = {
      "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
      "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
      ".": ".", "+": "+", "-": "−", "*": "×", "/": "÷",
      Enter: "=", "=": "=", Backspace: "⌫", Escape: "C",
      "%": "%",
    };
    const handler = (e) => {
      const mapped = keyMap[e.key];
      if (mapped) {
        e.preventDefault();
        handleInput(mapped);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleInput]);

  const getButtonStyle = (val) => {
    const base = {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "16px",
      fontSize: val === "0" ? "1.2rem" : "1.25rem",
      fontWeight: "500",
      cursor: "pointer",
      border: "none",
      transition: "all 0.12s ease",
      userSelect: "none",
      gridColumn: val === "0" ? "span 2" : "span 1",
      minHeight: "68px",
      letterSpacing: "0.01em",
    };

    if (val === "=") return { ...base, background: "#4f8ef7", color: "#fff", fontWeight: "600" };
    if (isOperator(val)) return { ...base, background: "#e8f0fe", color: "#4f8ef7", fontWeight: "600" };
    if (["C", "±", "%"].includes(val)) return { ...base, background: "#f0f0f5", color: "#555" };
    if (val === "⌫") return { ...base, background: "#fef0f0", color: "#e05c5c" };
    return { ...base, background: "#fff", color: "#222" };
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f6fb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
        padding: "20px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "360px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h1 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "600", color: "#333", letterSpacing: "-0.01em" }}>
            Calculator
          </h1>
          <button
            onClick={() => setShowHistory((s) => !s)}
            style={{
              background: showHistory ? "#4f8ef7" : "#e8f0fe",
              color: showHistory ? "#fff" : "#4f8ef7",
              border: "none",
              borderRadius: "10px",
              padding: "6px 14px",
              fontSize: "0.8rem",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {showHistory ? "Calculator" : "History"}
          </button>
        </div>

        {/* Card */}
        <div
          style={{
            background: "#fff",
            borderRadius: "24px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            overflow: "hidden",
          }}
        >
          {showHistory ? (
            // History Panel
            <div style={{ padding: "20px", minHeight: "380px" }}>
              <p style={{ margin: "0 0 12px", fontSize: "0.8rem", color: "#999", fontWeight: "500" }}>
                RECENT CALCULATIONS
              </p>
              {history.length === 0 ? (
                <div style={{ textAlign: "center", color: "#bbb", marginTop: "60px", fontSize: "0.95rem" }}>
                  No history yet.<br />Start calculating!
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {history.map((entry, i) => (
                    <div
                      key={i}
                      style={{
                        background: "#f8f9ff",
                        borderRadius: "12px",
                        padding: "10px 14px",
                        fontSize: "0.9rem",
                        color: "#444",
                        fontFamily: "'DM Mono', 'Courier New', monospace",
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        const result = entry.split(" = ")[1];
                        setDisplay(result);
                        setShowHistory(false);
                        setJustEvaluated(true);
                      }}
                    >
                      {entry}
                    </div>
                  ))}
                </div>
              )}
              {history.length > 0 && (
                <button
                  onClick={() => setHistory([])}
                  style={{
                    marginTop: "16px",
                    background: "none",
                    border: "1px solid #eee",
                    borderRadius: "10px",
                    padding: "8px 16px",
                    color: "#e05c5c",
                    fontSize: "0.8rem",
                    cursor: "pointer",
                    width: "100%",
                  }}
                >
                  Clear History
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Display */}
              <div
                style={{
                  padding: "28px 24px 16px",
                  textAlign: "right",
                  borderBottom: "1px solid #f0f0f5",
                }}
              >
                <div style={{ fontSize: "0.8rem", color: "#aaa", minHeight: "20px", marginBottom: "4px", fontFamily: "monospace" }}>
                  {expression || " "}
                </div>
                <div
                  style={{
                    fontSize: display.length > 12 ? "1.6rem" : display.length > 8 ? "2rem" : "2.8rem",
                    fontWeight: "300",
                    color: "#111",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.1,
                    transition: "font-size 0.1s",
                    wordBreak: "break-all",
                  }}
                >
                  {display}
                </div>
              </div>

              {/* Buttons */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "10px",
                  padding: "16px",
                }}
              >
                {BUTTONS.flat().map((btn, i) => (
                  <button
                    key={i}
                    style={getButtonStyle(btn)}
                    onClick={() => handleInput(btn)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "0.8";
                      e.currentTarget.style.transform = "scale(0.97)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.transform = "scale(1)";
                    }}
                    onMouseDown={(e) => {
                      e.currentTarget.style.transform = "scale(0.93)";
                    }}
                    onMouseUp={(e) => {
                      e.currentTarget.style.transform = "scale(0.97)";
                    }}
                  >
                    {btn}
                  </button>
                ))}
              </div>

              {/* Keyboard hint */}
              <p style={{ textAlign: "center", fontSize: "0.72rem", color: "#ccc", margin: "0 0 4px", letterSpacing: "0.02em" }}>
                ⌨️ Keyboard supported
              </p>

              {/* Signature */}
              <p style={{ textAlign: "center", fontSize: "0.7rem", color: "#d0d0e0", margin: "0 0 14px", letterSpacing: "0.05em", fontStyle: "italic" }}>
                crafted by Araragi Okio
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
