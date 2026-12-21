/**
 * Resolves the target dashboard view (and optional super-admin shortcut)
 * for a logged-in user based on role, assigned service, and active domain.
 */
export function getProfileDashboardTarget(currentUser, isSportsActive = false) {
  const userRole = (currentUser?.role || '').toLowerCase();
  const rawSvc = (
    currentUser?.assignedService ||
    currentUser?.adminDomain ||
    currentUser?.department ||
    ''
  ).toLowerCase();

  const isSportsCategory =
    rawSvc.includes('sport') ||
    rawSvc === 'badminton' ||
    rawSvc === 'cricket' ||
    rawSvc === 'football' ||
    rawSvc === 'swimming';

  let isSportsAdmin =
    userRole === 'sports-admin' ||
    userRole === 'sports_admin' ||
    (userRole === 'admin' && isSportsCategory);

  if (userRole === 'admin' && !isSportsAdmin && currentUser?.email) {
    try {
      const sportSaved = JSON.parse(localStorage.getItem('pams_sports_admin_users') || '[]');
      if (
        sportSaved.some(
          (u) => u.email?.toLowerCase().trim() === currentUser.email.toLowerCase().trim()
        )
      ) {
        isSportsAdmin = true;
      }
    } catch (e) {}
  }

  const isSuperAdmin = userRole === 'superadmin' || userRole === 'super_admin';
  const isAdmin = userRole === 'admin' && !isSportsAdmin;
  const isReceptionist = userRole === 'receptionist';
  const isTrainer = userRole === 'trainer';
  const isStaff = isSuperAdmin || isSportsAdmin || isAdmin || isReceptionist || isTrainer;

  let view = 'customer-dashboard';
  if (isSuperAdmin) {
    view = 'superadmin-dashboard';
  } else if (isSportsAdmin) {
    view = 'sports-admin';
  } else if (isAdmin) {
    view = 'gym-admin';
  } else if (isReceptionist) {
    const isSportsReceptionist =
      currentUser?.adminDomain === 'sports' ||
      currentUser?.assignedService === 'sports' ||
      currentUser?.department === 'sports' ||
      currentUser?.email?.toLowerCase() === 'preethi@gmail.com' ||
      currentUser?.email?.toLowerCase() === 'abhissid4@gmail.com' ||
      currentUser?.email?.toLowerCase() === 'priya.nair@pams.in' ||
      isSportsActive;
    view = isSportsReceptionist ? 'sports-receptionist' : 'receptionist-dashboard';
  } else if (isTrainer) {
    view = 'trainer-dashboard';
  } else if (isSportsActive) {
    view = 'sports-customer-dashboard';
  }

  return {
    view,
    isSuperAdmin,
    isSportsAdmin,
    isAdmin,
    isReceptionist,
    isTrainer,
    isStaff,
  };
}
