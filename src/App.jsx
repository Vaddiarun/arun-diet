import { useState, useRef } from "react";
import html2pdf from "html2pdf.js";
import "./App.css";

function App() {
  const [userInput, setUserInput] = useState("");
  const [customSectionHeading, setCustomSectionHeading] = useState("");
  const contentRef = useRef(null);

  // Personal Details State
  const [clientName, setClientName] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [gender, setGender] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [emailId, setEmailId] = useState("");

  // Fitness Objectives State
  const [fitnessObjectives, setFitnessObjectives] = useState({
    weightLoss: false,
    muscleGain: false,
    muscleGainWithFatLoss: false,
    strengthImprovement: false,
    generalFitness: false,
  });

  // Current Fitness Details State
  const [fitnessLevel, setFitnessLevel] = useState("");
  const [previousGymExperience, setPreviousGymExperience] = useState("");
  const [currentWeight, setCurrentWeight] = useState("");
  const [targetWeight, setTargetWeight] = useState("");

  // Training Preference State
  const [trainingPreference, setTrainingPreference] = useState({
    gymTraining: false,
    functionalTraining: false,
    cardio: false,
    strengthTraining: false,
  });

  // Training Schedule State
  const [daysPerWeek, setDaysPerWeek] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [personalTrainingRequired, setPersonalTrainingRequired] = useState("");

  // Health & Medical Declaration State
  const [hasInjuries, setHasInjuries] = useState("");
  const [injuryDetails, setInjuryDetails] = useState("");
  const [medicalConditions, setMedicalConditions] = useState("");
  const [medications, setMedications] = useState("");
  const [doctorsClearance, setDoctorsClearance] = useState("");

  // Diet & Lifestyle Information State
  const [dietaryPreference, setDietaryPreference] = useState("");
  const [occupation, setOccupation] = useState("");
  const [dailyActivityLevel, setDailyActivityLevel] = useState("");
  const [averageSleepDuration, setAverageSleepDuration] = useState("");
  const [alcoholConsumption, setAlcoholConsumption] = useState("");
  const [smoking, setSmoking] = useState("");

  // Table State
  const [showTableModal, setShowTableModal] = useState(false);
  const [tableModalStep, setTableModalStep] = useState(1);
  const [tableHeading, setTableHeading] = useState("");
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [tableData, setTableData] = useState([]);

  // Auto-Table State
  const [formatAsTable, setFormatAsTable] = useState(false);

  const initializeTableData = (rows, cols) => {
    const newData = Array(rows)
      .fill()
      .map(() => Array(cols).fill(""));
    setTableData(newData);
  };

  const handleTableDataChange = (row, col, value) => {
    const newData = [...tableData];
    newData[row][col] = value;
    setTableData(newData);
  };

  const generateTableHTML = () => {
    if (tableData.length === 0) return "";

    let tableHTML = `<table style="width: 100%; border-collapse: collapse; margin: 15px 0; border: 1px solid #ddd;">`;

    tableData.forEach((row, rowIndex) => {
      tableHTML += `<tr>`;
      row.forEach((cell, colIndex) => {
        const isHeader = rowIndex === 0;
        const bgColor = isHeader ? "#e8e8e8" : "transparent";
        const fontWeight = isHeader ? "bold" : "normal";
        const fontSize = isHeader ? "16px" : "12px";
        const cellContent = cell.replace(/\n/g, '<br/>');
        tableHTML += `<td style="padding: 10px; border: 1px solid #ddd; background-color: ${bgColor}; font-weight: ${fontWeight}; font-size: ${fontSize};">${cellContent}</td>`;
      });
      tableHTML += `</tr>`;
    });

    tableHTML += `</table>`;
    return tableHTML;
  };

  const insertTable = () => {
    const tableHTML = generateTableHTML();
    const fullHTML = `${tableHeading ? `<h4 style="font-weight: bold; margin-bottom: 10px; font-size: 18px; text-align: center;">${tableHeading}</h4>` : ""}${tableHTML}`;
    setUserInput((prev) => prev + "\n\n" + fullHTML);
    setShowTableModal(false);
    setTableHeading("");
    setTableRows(3);
    setTableCols(3);
    setTableData([]);
  };

  // Auto-detect and parse diet plan text into a structured table
  const parseDietPlanToTable = (text) => {
    if (!text || !text.trim()) return "";

    // Patterns to detect time/meal section headers
    const sectionHeaderPattern = /^(.*?(?:\d{1,2}:\d{2}|AM|PM|morning|afternoon|evening|night|pre-workout|post-workout|before bed|mid-morning|lunch|dinner|breakfast|snack|workout).*?)$/im;

    const lines = text.split("\n");
    const rows = []; // { time, meal, details }
    let currentRow = null;

    const timePattern = /\b\d{1,2}:\d{2}(?:\s*[AP]M)?(?:\s*[-–]\s*\d{1,2}:\d{2}(?:\s*[AP]M)?)?\b/i;
    const emojiTimePattern = /^[\u{1F300}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FEFF}\u{1F000}-\u{1FFFF}\s]*\d{1,2}:\d{2}/u;
    const sectionKeywords = /\b(pre-workout|post-workout|workout|breakfast|lunch|dinner|snack|mid-morning|before bed|morning|evening|night|afternoon)\b/i;

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      const hasTime = timePattern.test(trimmed);
      const hasKeyword = sectionKeywords.test(trimmed);
      const isHeader = hasTime || (hasKeyword && trimmed.length < 80);

      if (isHeader) {
        // Save previous row
        if (currentRow) rows.push(currentRow);

        // Extract time from line
        const timeMatch = trimmed.match(timePattern);
        const timeStr = timeMatch ? timeMatch[0] : "";

        // Clean the meal label: remove emojis, time, and leading punctuation
        let mealLabel = trimmed
          .replace(timePattern, "")
          .replace(/^[\u{1F300}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FEFF}\u{1F000}-\u{1FFFF}\u23F0\uFE0F\u{1F4CC}\u{1F3CB}\u{1F374}\u{1F375}\u{2615}\u{1F319}\u{1F634}\u{1F957}\u2600-\u26FF\u2702-\u27B0\s–\-:()]+/u, "")
          .replace(/[–\-:()]+$/, "")
          .trim();

        currentRow = { time: timeStr, meal: mealLabel, details: [] };
      } else if (currentRow) {
        // This is a detail line for the current section
        const cleaned = trimmed
          .replace(/^[✔❌📌☕🏋️🍳🍱🌙🛌✅\-•*]+\s*/u, "")
          .trim();
        if (cleaned) currentRow.details.push(cleaned);
      } else {
        // Before any section header — treat as a header/title row
        rows.push({ time: "", meal: trimmed, details: [] });
      }
    });

    if (currentRow) rows.push(currentRow);

    if (rows.length === 0) return "";

    let html = `<table style="width:100%;border-collapse:collapse;margin:15px 0;font-size:12px;page-break-inside:auto;">`;
    // Header row
    html += `<tr style="page-break-inside:avoid;page-break-after:auto;">
      <th style="padding:10px;border:1px solid #ccc;background:#2c3e50;color:#fff;font-weight:bold;text-align:left;width:18%;">⏰ Time</th>
      <th style="padding:10px;border:1px solid #ccc;background:#2c3e50;color:#fff;font-weight:bold;text-align:left;width:28%;">🍽 Meal / Activity</th>
      <th style="padding:10px;border:1px solid #ccc;background:#2c3e50;color:#fff;font-weight:bold;text-align:left;">📝 Details</th>
    </tr>`;

    rows.forEach((row, idx) => {
      const bg = idx % 2 === 0 ? "#f9f9f9" : "#ffffff";
      const detailsHTML = row.details.length
        ? `<ul style="margin:0;padding-left:16px;">${row.details.map((d) => `<li style="page-break-inside:avoid;">${d}</li>`).join("")}</ul>`
        : "";
      html += `<tr style="background:${bg};page-break-inside:avoid;page-break-after:auto;">
        <td style="padding:10px;border:1px solid #ccc;vertical-align:top;font-weight:bold;white-space:nowrap;page-break-inside:avoid;">${row.time}</td>
        <td style="padding:10px;border:1px solid #ccc;vertical-align:top;font-weight:bold;page-break-inside:avoid;">${row.meal}</td>
        <td style="padding:10px;border:1px solid #ccc;vertical-align:top;page-break-inside:avoid;">${detailsHTML}</td>
      </tr>`;
    });

    html += `</table>`;
    return html;
  };

  const toggleObjective = (objective) => {
    setFitnessObjectives((prev) => ({
      ...prev,
      [objective]: !prev[objective],
    }));
  };

  const toggleTrainingPreference = (preference) => {
    setTrainingPreference((prev) => ({
      ...prev,
      [preference]: !prev[preference],
    }));
  };

  const predefinedContent = `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; margin-top: 40px;">
      <h3 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; margin-bottom: 15px;">
        Declaration
      </h3>
      <p style="font-size: 12px; text-align: justify; margin-bottom: 15px;">
        I hereby confirm that the information provided above is true and correct to the best of my knowledge. I understand that participating in fitness activities involves physical exertion and I agree to follow the gym rules and trainer instructions.
      </p>
      
      <div style="margin-top: 30px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 40px;">
          <div>
            <p style="font-size: 11px; margin-bottom: 30px;">Client Signature: ____________________</p>
            <p style="font-size: 11px;">Date: ______________________</p>
          </div>
          <div>
            <p style="font-size: 11px; margin-bottom: 30px;">Trainer Signature: ____________________</p>
            <p style="font-size: 11px;">Date: ______________________</p>
          </div>
        </div>
      </div>
    </div>
  `;

  const generateFormDetailsHTML = () => {
    return `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.8;">
        <h1 style="text-align: center; color: #2c3e50; font-size: 20px; border-bottom: 3px solid #3498db; padding-bottom: 15px; margin-bottom: 25px;">
          PERSONAL TRAINING (PT) FORM
        </h1>

        <div style="margin-bottom: 25px;">
          <h3 style="color: #2c3e50; font-size: 14px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px;">
            Section 1: Personal Details
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="padding: 8px 0; width: 50%;"><strong>Client Name:</strong> ${clientName}</td>
              <td style="padding: 8px 0; width: 50%;"><strong>Age:</strong> ${age}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Height:</strong> ${height}</td>
              <td style="padding: 8px 0;"><strong>Gender:</strong> ${gender}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Contact Number:</strong> ${contactNumber}</td>
              <td style="padding: 8px 0;"><strong>Email ID:</strong> ${emailId}</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 25px;">
          <h3 style="color: #2c3e50; font-size: 14px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px;">
            Section 2: Fitness Objectives
          </h3>
          <div style="font-size: 12px;">
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${fitnessObjectives.weightLoss ? "✓" : ""}
              </span>
              <span>Weight loss</span>
            </div>
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${fitnessObjectives.muscleGain ? "✓" : ""}
              </span>
              <span>Muscle gain</span>
            </div>
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${fitnessObjectives.muscleGainWithFatLoss ? "✓" : ""}
              </span>
              <span>Muscle gain with fat loss</span>
            </div>
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${fitnessObjectives.strengthImprovement ? "✓" : ""}
              </span>
              <span>Strength improvement</span>
            </div>
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${fitnessObjectives.generalFitness ? "✓" : ""}
              </span>
              <span>General fitness</span>
            </div>
          </div>
        </div>

        <div style="margin-bottom: 25px;">
          <h3 style="color: #2c3e50; font-size: 14px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px;">
            Section 3: Current Fitness Details
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="padding: 8px 0; width: 50%;"><strong>Fitness Level:</strong> ${fitnessLevel}</td>
              <td style="padding: 8px 0; width: 50%;"><strong>Previous Gym Experience:</strong> ${previousGymExperience}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Current Weight:</strong> ${currentWeight}</td>
              <td style="padding: 8px 0;"><strong>Target Weight:</strong> ${targetWeight}</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 25px;">
          <h3 style="color: #2c3e50; font-size: 14px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px;">
            Section 4: Training Preference
          </h3>
          <div style="font-size: 12px;">
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${trainingPreference.gymTraining ? "✓" : ""}
              </span>
              <span>Gym Training</span>
            </div>
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${trainingPreference.functionalTraining ? "✓" : ""}
              </span>
              <span>Functional Training</span>
            </div>
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${trainingPreference.cardio ? "✓" : ""}
              </span>
              <span>Cardio</span>
            </div>
            <div style="padding: 6px 0; display: flex; align-items: center;">
              <span style="width: 20px; border: 1px solid #333; text-align: center; margin-right: 10px; font-weight: bold;">
                ${trainingPreference.strengthTraining ? "✓" : ""}
              </span>
              <span>Strength Training</span>
            </div>
          </div>
        </div>

        <div style="margin-bottom: 25px;">
          <h3 style="color: #2c3e50; font-size: 14px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px;">
            Section 5: Training Schedule
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="padding: 8px 0; width: 50%;"><strong>Days per Week:</strong> ${daysPerWeek}</td>
              <td style="padding: 8px 0; width: 50%;"><strong>Preferred Time:</strong> ${preferredTime}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Personal Training Required:</strong> ${personalTrainingRequired}</td>
            </tr>
          </table>
        </div>
<br>
        <div style="margin-bottom: 25px;">
          <h3 style="color: #2c3e50; font-size: 14px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px;">
            Section 6: Health & Medical Declaration
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="padding: 8px 0; width: 50%;"><strong>Do you have any injuries?:</strong> ${hasInjuries}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>If yes, please specify:</strong> ${injuryDetails}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Medical Conditions (if any):</strong> ${medicalConditions}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Medications (if any):</strong> ${medications}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Doctor's Clearance Required:</strong> ${doctorsClearance}</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 25px;">
          <h3 style="color: #2c3e50; font-size: 14px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px;">
            Section 7: Diet & Lifestyle Information
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="padding: 8px 0; width: 50%;"><strong>Dietary Preference:</strong> ${dietaryPreference}</td>
              <td style="padding: 8px 0; width: 50%;"><strong>Occupation:</strong> ${occupation}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Daily Activity Level:</strong> ${dailyActivityLevel}</td>
              <td style="padding: 8px 0;"><strong>Average Sleep Duration:</strong> ${averageSleepDuration}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Alcohol Consumption:</strong> ${alcoholConsumption}</td>
              <td style="padding: 8px 0;"><strong>Smoking:</strong> ${smoking}</td>
            </tr>
          </table>
        </div>
      </div>
    `;
  };

  const generateCustomContentHTML = () => {
    if (!userInput) return "";

    const contentHTML = formatAsTable
      ? parseDietPlanToTable(userInput)
      : `<p style="font-size: 12px; line-height: 1.6; white-space: pre-wrap;">${userInput}</p>`;

    return `
      <div style="margin-bottom: 25px; page-break-inside: avoid;">
        ${customSectionHeading
        ? `<h3 style="color: #2c3e50; font-size: 22px; border-bottom: 2px solid #e0e0e0; padding-bottom: 8px; margin-bottom: 12px; text-align: center; font-weight: bold;">
                ${customSectionHeading}
              </h3>`
        : ""
      }
        ${contentHTML}
      </div>
    `;
  };

  const generatePDF = () => {
    const element = contentRef.current;

    const options = {
      margin: 10,
      filename: "document.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
          // Strip Tailwind oklch classes to prevent html2canvas parse errors
          const all = clonedDoc.querySelectorAll("[class]");
          all.forEach((el) => el.removeAttribute("class"));
        },
      },
      jsPDF: { orientation: "portrait", unit: "mm", format: "a4" }
    };

    html2pdf()
      .set(options)
      .from(element)
      .save()
      .catch((err) => {
        console.error("PDF generation failed:", err);
        alert("PDF download failed. Please try again.");
      });
  };

  console.log('Rendering App, showTableModal:', showTableModal);

  return (
    <>
      <div className="min-h-screen bg-neutral-900 p-8" style={{ fontFamily: 'Arial, sans-serif' }}>
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
              PT FORM GENERATOR
            </h1>
            <p className="text-neutral-400 text-lg">Professional Training Documentation</p>
          </div>

          {/* Personal Details Form */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Section 1: Personal Details
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Client Name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                  placeholder="Enter client name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Age
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                  placeholder="Enter age"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Height
                </label>
                <input
                  type="text"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                  placeholder="e.g., 5'10 inches"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                  placeholder="Enter contact number"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Email ID
                </label>
                <input
                  type="email"
                  value={emailId}
                  onChange={(e) => setEmailId(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                  placeholder="Enter email"
                />
              </div>
            </div>
          </div>

          {/* Fitness Objectives Form */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Section 2: Fitness Objectives
            </h2>
            <p className="text-sm text-neutral-400 mb-4">Select one or more</p>
            <div className="space-y-3">
              {[
                { key: "weightLoss", label: "Weight loss" },
                { key: "muscleGain", label: "Muscle gain" },
                {
                  key: "muscleGainWithFatLoss",
                  label: "Muscle gain with fat loss",
                },
                { key: "strengthImprovement", label: "Strength improvement" },
                { key: "generalFitness", label: "General fitness" },
              ].map((objective) => (
                <label
                  key={objective.key}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={fitnessObjectives[objective.key]}
                    onChange={() => toggleObjective(objective.key)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-neutral-300">{objective.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Current Fitness Details Form */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Section 3: Current Fitness Details
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Fitness Level
                </label>
                <input
                  type="text"
                  value={fitnessLevel}
                  onChange={(e) => setFitnessLevel(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Previous Gym Experience
                </label>
                <input
                  type="text"
                  value={previousGymExperience}
                  onChange={(e) => setPreviousGymExperience(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Current Weight
                </label>
                <input
                  type="text"
                  value={currentWeight}
                  onChange={(e) => setCurrentWeight(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Target Weight
                </label>
                <input
                  type="text"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
            </div>
          </div>

          {/* Training Preference Form */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Section 4: Training Preference
            </h2>
            <p className="text-sm text-neutral-400 mb-4">Select one or more</p>
            <div className="space-y-3">
              {[
                { key: "gymTraining", label: "Gym Training" },
                { key: "functionalTraining", label: "Functional Training" },
                { key: "cardio", label: "Cardio" },
                { key: "strengthTraining", label: "Strength Training" },
              ].map((preference) => (
                <label
                  key={preference.key}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={trainingPreference[preference.key]}
                    onChange={() => toggleTrainingPreference(preference.key)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-neutral-300">{preference.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Training Schedule Form */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Section 5: Training Schedule
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Days per Week
                </label>
                <input
                  type="text"
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Preferred Time
                </label>
                <input
                  type="text"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Personal Training Required
                </label>
                <input
                  type="text"
                  value={personalTrainingRequired}
                  onChange={(e) => setPersonalTrainingRequired(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
            </div>
          </div>

          {/* Health & Medical Declaration Form */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Section 6: Health & Medical Declaration
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Do you have any injuries?
                </label>
                <input
                  type="text"
                  value={hasInjuries}
                  onChange={(e) => setHasInjuries(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  If yes, please specify
                </label>
                <input
                  type="text"
                  value={injuryDetails}
                  onChange={(e) => setInjuryDetails(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Medical Conditions (if any)
                </label>
                <input
                  type="text"
                  value={medicalConditions}
                  onChange={(e) => setMedicalConditions(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Medications (if any)
                </label>
                <input
                  type="text"
                  value={medications}
                  onChange={(e) => setMedications(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Doctor's Clearance Required
                </label>
                <input
                  type="text"
                  value={doctorsClearance}
                  onChange={(e) => setDoctorsClearance(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
            </div>
          </div>

          {/* Diet & Lifestyle Information Form */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Section 7: Diet & Lifestyle Information
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Dietary Preference
                </label>
                <input
                  type="text"
                  value={dietaryPreference}
                  onChange={(e) => setDietaryPreference(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Occupation
                </label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Daily Activity Level
                </label>
                <input
                  type="text"
                  value={dailyActivityLevel}
                  onChange={(e) => setDailyActivityLevel(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Average Sleep Duration
                </label>
                <input
                  type="text"
                  value={averageSleepDuration}
                  onChange={(e) => setAverageSleepDuration(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Alcohol Consumption
                </label>
                <input
                  type="text"
                  value={alcoholConsumption}
                  onChange={(e) => setAlcoholConsumption(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-300 mb-2">
                  Smoking
                </label>
                <input
                  type="text"
                  value={smoking}
                  onChange={(e) => setSmoking(e.target.value)}
                  className="w-full p-2 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </div>
            </div>
          </div>
          <br></br>

          {/* Custom Content Input */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-neutral-600 pb-3">
              Custom Diet Plan
            </h2>
            <div className="grid grid-cols-1 gap-4 mb-4">
              <label className="block">
                <span className="text-lg font-semibold text-neutral-300 mb-2 block">
                  Custom Section Heading (Optional)
                </span>
                <input
                  type="text"
                  value={customSectionHeading}
                  onChange={(e) => setCustomSectionHeading(e.target.value)}
                  placeholder="Enter a heading for your custom section"
                  className="w-full p-3 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white"
                />
              </label>
            </div>

            <div className="block mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-semibold text-neutral-300">
                  Additional Content (Optional)
                </span>
                <label className="flex items-center gap-2 cursor-pointer select-none" title="Auto-detect and arrange content as a structured table">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={formatAsTable}
                      onChange={(e) => setFormatAsTable(e.target.checked)}
                    />
                    <div
                      className="w-10 h-5 rounded-full transition-colors duration-200"
                      style={{ backgroundColor: formatAsTable ? '#6366f1' : '#4b5563' }}
                    />
                    <div
                      className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200"
                      style={{ transform: formatAsTable ? 'translateX(20px)' : 'translateX(0)' }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-neutral-300">📊 Auto Table</span>
                </label>
              </div>
              {formatAsTable && (
                <div className="mb-2 flex items-start gap-2 bg-indigo-900/30 border border-indigo-700 rounded-sm px-3 py-2">
                  <span className="text-indigo-400 text-sm">✨</span>
                  <p className="text-indigo-300 text-xs leading-relaxed">
                    <strong>Auto Table ON:</strong> Your content will be auto-detected and arranged as a structured table in the PDF. Time slots and meal sections are parsed automatically.
                  </p>
                </div>
              )}
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Paste your diet plan or schedule here. Enable 'Auto Table' to auto-detect time/meal sections and render as a structured table in the PDF."
                className="w-full p-4 bg-neutral-900 border border-neutral-600 rounded-sm focus:outline-none focus:border-neutral-400 text-white resize-none"
                style={{ minHeight: "300px" }}
              />
            </div>

            <div className="flex gap-3 mb-4">
              <button
                onClick={() => {
                  console.log('Button clicked, showTableModal:', showTableModal);
                  setShowTableModal(true);
                  console.log('After setState');
                }}
                className="flex-1 bg-neutral-700 hover:bg-neutral-600 text-white font-bold py-3 px-6 rounded-sm transition duration-200 border border-neutral-600"
              >
                Insert Table
              </button>
              <button
                onClick={generatePDF}
                className="flex-1 bg-white hover:bg-neutral-100 text-neutral-900 font-bold py-3 px-6 rounded-sm transition duration-200"
              >
                Download PDF
              </button>
            </div>
          </div>

          {/* Preview Section */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-sm shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4 border-b border-neutral-600 pb-3">PDF Preview</h2>
            <div
              ref={contentRef}
              data-pdf-container
              style={{ position: "relative", minHeight: "400px", backgroundColor: "#ffffff", color: "#1f2937", padding: "24px" }}
            >
              {/* ── Gym-theme watermark (z-index 0, behind all content) ── */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 794 1123"
                preserveAspectRatio="xMidYMid slice"
                style={{
                  position: "absolute", top: 0, left: 0,
                  width: "100%", height: "100%",
                  zIndex: 0, pointerEvents: "none",
                }}
                aria-hidden="true"
              >
                {/* Realistic dumbbell tile positions */}
                {[
                  [130, 80], [430, 80], [680, 80],
                  [250, 210], [530, 210],
                  [100, 340], [380, 340], [660, 340],
                  [200, 470], [480, 470], [740, 470],
                  [120, 600], [400, 600], [670, 600],
                  [240, 730], [520, 730],
                  [110, 860], [390, 860], [660, 860],
                  [230, 990], [500, 990],
                ].map(([cx, cy], i) => {
                  const op = 0.10;
                  const col = "#888";
                  const plateOuter = "#999";
                  const plateInner = "#bbb";
                  const bar = "#777";
                  return (
                    <g key={i} opacity={op} transform={`translate(${cx}, ${cy})`}>
                      {/* ─── Left plates (outer → inner) ─── */}
                      <ellipse cx={-23} cy={0} rx={2.5} ry={9} fill={plateOuter} />
                      <ellipse cx={-20} cy={0} rx={2} ry={10} fill={plateInner} />
                      <ellipse cx={-17.5} cy={0} rx={1.75} ry={7.5} fill={plateOuter} />
                      {/* Left collar */}
                      <rect x={-16.5} y={-3} width={3.5} height={6} fill={col} rx={0.5} />

                      {/* ─── Bar with grip ─── */}
                      <rect x={-13} y={-1.5} width={26} height={3} fill={bar} rx={1.5} />
                      {/* Grip section */}
                      <rect x={-6} y={-2} width={12} height={4} fill="#666" rx={1} />
                      {/* Grip knurling */}
                      {[-4, -2, 0, 2, 4].map(dx => (
                        <line key={dx} x1={dx} y1={-2} x2={dx} y2={2} stroke="#555" strokeWidth={0.5} />
                      ))}

                      {/* ─── Right collar ─── */}
                      <rect x={13} y={-3} width={3.5} height={6} fill={col} rx={0.5} />
                      {/* ─── Right plates (inner → outer) ─── */}
                      <ellipse cx={17.5} cy={0} rx={1.75} ry={7.5} fill={plateOuter} />
                      <ellipse cx={20} cy={0} rx={2} ry={10} fill={plateInner} />
                      <ellipse cx={23} cy={0} rx={2.5} ry={9} fill={plateOuter} />
                    </g>
                  );
                })}

                {/* ── "VADDI ARUN" diagonal text — rotated around page center ── */}
                <text
                  x="397" y="540"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform="rotate(-35, 397, 540)"
                  fontSize="20"
                  fontWeight="900"
                  fontFamily="Arial, sans-serif"
                  fill="#c0c0c0"
                  letterSpacing="10"
                  opacity="0.30"
                >
                  ARUN
                </text>
              </svg>

              {/* Content Wrapper — z-index 1 keeps it above the watermark */}
              <div style={{ position: "relative", zIndex: "1" }}>
                {/* Form Details */}
                <div
                  dangerouslySetInnerHTML={{ __html: generateFormDetailsHTML() }}
                />

                {/* Additional Content */}
                {userInput && (
                  <div style={{ marginBottom: "24px", paddingBottom: "24px", borderTop: "2px solid #d1d5db", paddingTop: "24px" }}>
                    {customSectionHeading && (
                      <h3 style={{ fontSize: "18px", fontWeight: "bold", color: "#1f2937", marginBottom: "16px", borderBottom: "2px solid #d1d5db", paddingBottom: "8px" }}>
                        {customSectionHeading}
                      </h3>
                    )}
                    {formatAsTable ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: parseDietPlanToTable(userInput),
                        }}
                      />
                    ) : (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: userInput.replace(/\n/g, "<br/>"),
                        }}
                      />
                    )}
                  </div>
                )}

                {/* Declaration */}
                <div dangerouslySetInnerHTML={{ __html: predefinedContent }} />
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="mt-8 bg-neutral-800 border-l-4 border-neutral-500 p-4 rounded-sm">
            <p className="text-neutral-300">
              <strong className="text-white">How it works:</strong> Fill out your personal details and
              select your fitness objectives. Add any additional notes in the
              content box if needed. When you click "Download PDF", it will
              generate a professional PT form with your information, followed by
              the declaration and signature section.
            </p>
          </div>
        </div>
      </div>

      {/* Table Modal */}
      {showTableModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }} onClick={() => console.log('Modal overlay clicked')}>
          <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '32px', maxWidth: '672px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            {tableModalStep === 1 ? (
              <>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">
                  Insert Table - Step 1: Settings
                </h3>

                <div className="grid grid-cols-1 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Table Heading (Optional)
                    </label>
                    <input
                      type="text"
                      value={tableHeading}
                      onChange={(e) => setTableHeading(e.target.value)}
                      placeholder="Enter table heading"
                      className="w-full p-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Number of Rows
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={tableRows}
                        onChange={(e) => {
                          const rows = parseInt(e.target.value) || 1;
                          setTableRows(rows);
                          initializeTableData(rows, tableCols);
                        }}
                        className="w-full p-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Number of Columns
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={tableCols}
                        onChange={(e) => {
                          const cols = parseInt(e.target.value) || 1;
                          setTableCols(cols);
                          initializeTableData(tableRows, cols);
                        }}
                        className="w-full p-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setShowTableModal(false);
                      setTableModalStep(1);
                      setTableHeading("");
                      setTableRows(3);
                      setTableCols(3);
                      setTableData([]);
                    }}
                    className="px-6 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      initializeTableData(tableRows, tableCols);
                      setTableModalStep(2);
                    }}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">
                  Insert Table - Step 2: Fill Data
                </h3>

                <div className="mb-6">
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Fill Table Data (First row will be headers with gray
                    background):
                  </p>
                  <div className="border-2 border-gray-300 rounded-lg p-4 max-h-96 overflow-y-auto">
                    {tableData.map((row, rowIndex) => (
                      <div
                        key={rowIndex}
                        className="mb-4 pb-4 border-b border-gray-200 last:border-b-0"
                      >
                        <p className="text-sm font-semibold text-gray-600 mb-2">
                          {rowIndex === 0 ? "Header Row" : `Row ${rowIndex}`}
                        </p>
                        <div
                          className="grid gap-2"
                          style={{
                            gridTemplateColumns: `repeat(${tableCols}, 1fr)`,
                          }}
                        >
                          {row.map((cell, colIndex) => (
                            <textarea
                              key={`${rowIndex}-${colIndex}`}
                              value={cell}
                              onChange={(e) =>
                                handleTableDataChange(
                                  rowIndex,
                                  colIndex,
                                  e.target.value,
                                )
                              }
                              placeholder={`Cell ${rowIndex + 1}-${colIndex + 1}`}
                              className="p-2 border-2 border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                              rows="3"
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setTableModalStep(1)}
                    className="px-6 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => {
                      setShowTableModal(false);
                      setTableModalStep(1);
                      insertTable();
                    }}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                  >
                    Insert Table
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
