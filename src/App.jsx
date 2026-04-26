import { useState } from "react";
import Header from "./components/Header";
import TabBar from "./components/TabBar";
import UploadTab from "./components/UploadTab";
import CameraTab from "./components/CameraTab";
import ResultsPanel from "./components/ResultsPanel";
import "./styles/globals.css";
import "./App.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("upload");
  const [results, setResults] = useState([]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const addResults = (newResults) => {
    setResults((prev) => [...newResults, ...prev]);
  };

  const clearResults = () => setResults([]);

  return (
    <div className="app">
      <Header />
      <TabBar activeTab={activeTab} onChange={handleTabChange} />

      <div className="workspace">
        <div className="input-panel">
          {activeTab === "upload" && <UploadTab onResults={addResults} />}
          {activeTab === "camera" && <CameraTab onResults={addResults} />}
        </div>

        <ResultsPanel results={results} onClear={clearResults} />
      </div>
    </div>
  );
}
