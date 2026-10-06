import React from "react";
import AdminDashboard from "@/pages/AdminDashboard";

export default function GymAdminDashboard({
  user,
  currentUser,
  onLogout,
  onBackToHome,
  onSwitchDashboard,
  onOpenSportsPage,
  onOpenFitnessPage,
  initialServiceKey,
  initialSubModule,
}) {
  return (
    <AdminDashboard
      user={user || currentUser}
      currentUser={user || currentUser}
      onLogout={onLogout}
      onBackToHome={onBackToHome}
      onSwitchDashboard={onSwitchDashboard}
      onOpenSportsPage={onOpenSportsPage}
      onOpenFitnessPage={onOpenFitnessPage}
      initialServiceKey={initialServiceKey}
      initialSubModule={initialSubModule}
    />
  );
}
