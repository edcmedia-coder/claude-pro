import React, { useState } from "react";
import { AppProvider } from "@/context/AppContext";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import ChatArea from "@/components/ChatArea";
import SettingsModal from "@/components/SettingsModal";
import SkillsModal from "@/components/SkillsModal";
import AgentsModal from "@/components/AgentsModal";

type Modal = "settings" | "skills" | "agents" | null;

function Shell() {
  const [modal, setModal] = useState<Modal>(null);
  const openModal = (m: Modal) => setModal(m);
  const closeModal = () => setModal(null);

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
      {/* Sidebar */}
      <Sidebar
        onOpenSkills={() => openModal("skills")}
        onOpenAgents={() => openModal("agents")}
        onOpenSettings={() => openModal("settings")}
      />

      {/* Main area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        <Header onOpenSettings={() => openModal("settings")} />
        <ChatArea />
      </div>

      {/* Modals */}
      {modal === "settings" && <SettingsModal onClose={closeModal} />}
      {modal === "skills" && <SkillsModal onClose={closeModal} />}
      {modal === "agents" && <AgentsModal onClose={closeModal} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
