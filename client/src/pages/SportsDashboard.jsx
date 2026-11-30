import React from 'react';
import SportsAdminDashboard from '../modules/sports/dashboards/admin/SportsAdminDashboard';

export default function SportsDashboard(props) {
  return (
    <SportsAdminDashboard
      user={props.currentUser || props.user}
      onLogout={props.onLogout}
      onBackToHome={props.onBackToHome}
      onSwitchDashboard={props.onSwitchDashboard}
      onOpenSportsPage={props.onOpenSportsPage}
      onOpenFitnessPage={props.onOpenFitnessPage}
      initialTab={props.initialTab || 'command'}
    />
  );
}
