const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('client/src/pages/SuperAdminDashboard.jsx');
let s = fs.readFileSync(targetPath, 'utf8');

// 1. Update categoryAdmins
const oldCatAdmins = `  const categoryAdmins = users.filter((u) => {
    if (!u) return false;
    const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');

    // Strictly Administrators only in Administrator Authority management table
    const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
    if (!isAdmin) return false;

    if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) {
      return false;
    }

    const srv = (u.assignedService || u.adminDomain || 'fitness').toLowerCase();
    if (activeCategory === 'sports') {
      return (
        srv === 'sports' ||
        srv === 'badminton' ||
        srv === 'cricket' ||
        srv === 'football' ||
        srv === 'swimming' ||
        srv === 'all'
      );
    }
    return (
      srv === 'fitness' ||
      srv === 'gym' ||
      srv === 'yoga' ||
      srv === 'zumba' ||
      srv === 'all'
    );
  });`;

const newCatAdmins = `  const categoryAdmins = users.filter((u) => {
    if (!u) return false;
    const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');

    // Strictly Administrators only in Administrator Authority management table
    const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
    if (!isAdmin) return false;

    if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) {
      return false;
    }

    const srv = String(u.assignedService || '').toLowerCase();
    const dom = String(u.adminDomain || '').toLowerCase();
    const dept = String(u.department || u.category || '').toLowerCase();
    const spec = String(u.specialty || '').toLowerCase();
    const acts = (Array.isArray(u.activities) ? u.activities : []).map((a) => String(a).toLowerCase());

    const sportsKeywords = ['sport', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis', 'court', 'athletics'];
    const isSportsAdmin =
      dom === 'sports' ||
      srv === 'sports' ||
      sportsKeywords.some((k) => srv.includes(k) || dept.includes(k) || spec.includes(k) || acts.some((a) => a.includes(k)));

    const isUniversalAdmin = dom === 'all' || srv === 'all';

    if (activeCategory === 'sports') {
      return isSportsAdmin || isUniversalAdmin;
    }
    return !isSportsAdmin || isUniversalAdmin;
  });`;

// 2. Update getServiceDisplayName
const oldGetSvc = `  const getServiceDisplayName = (key) => {
    const s = (key || '').toLowerCase();
    if (s === 'gym' || s === 'fitness' || s === 'yoga' || s === 'zumba') return 'Gym & Fitness';
    if (s === 'sports' || s === 'badminton' || s === 'cricket' || s === 'football' || s === 'swimming') return 'Sports Arenas';
    if (s === 'all') return 'All Disciplines';
    return 'General Discipline';
  };`;

const newGetSvc = `  const getServiceDisplayName = (userOrKey) => {
    let key = '';
    if (typeof userOrKey === 'object' && userOrKey !== null) {
      key = (userOrKey.adminDomain === 'sports' ? 'sports' : (userOrKey.assignedService || userOrKey.adminDomain || 'fitness'));
    } else {
      key = userOrKey || '';
    }
    const s = String(key || '').toLowerCase();
    if (s.includes('sport') || ['badminton', 'cricket', 'football', 'swimming', 'turf', 'tennis'].some(k => s.includes(k))) return 'Sports Arenas';
    if (s === 'gym' || s === 'fitness' || s === 'yoga' || s === 'zumba') return 'Gym & Fitness';
    if (s === 'all') return 'All Disciplines';
    return s ? s.toUpperCase() : (activeCategory === 'sports' ? 'Sports Arenas' : 'Gym & Fitness');
  };`;

// 3. Update nonSuperAdmins in loadAllData
const oldNonSuper = `      if (usersRes?.data) {
        const nonSuperAdmins = usersRes.data.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');
          return (
            roleLower !== 'superadmin' &&
            u.email !== 'abhigangamolla@gmail.com' &&
            !(u.name && u.name.toLowerCase().includes('super admin'))
          );
        });
        setUsers(nonSuperAdmins);
      }`;

const newNonSuper = `      if (usersRes?.data) {
        let nonSuperAdmins = usersRes.data.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');
          return (
            roleLower !== 'superadmin' &&
            u.email !== 'abhigangamolla@gmail.com' &&
            !(u.name && u.name.toLowerCase().includes('super admin'))
          );
        });

        try {
          const targetTable = cat === 'sports' ? 'pams_sports_admin_users' : 'pams_fitness_admin_users';
          const localSaved = localStorage.getItem(targetTable);
          if (localSaved) {
            const parsed = JSON.parse(localSaved);
            if (Array.isArray(parsed)) {
              parsed.forEach((localU) => {
                if (!nonSuperAdmins.some((x) => x.email === localU.email || x._id === localU._id)) {
                  nonSuperAdmins.push(localU);
                }
              });
            }
          }
        } catch (e) {}

        setUsers(nonSuperAdmins);
      }`;

const normalize = str => str.replace(/\r\n/g, '\n');
s = normalize(s);

if (s.includes(normalize(oldCatAdmins))) {
  s = s.replace(normalize(oldCatAdmins), normalize(newCatAdmins));
  console.log('Replaced categoryAdmins');
} else {
  console.error('Failed to find oldCatAdmins');
}

if (s.includes(normalize(oldGetSvc))) {
  s = s.replace(normalize(oldGetSvc), normalize(newGetSvc));
  console.log('Replaced getServiceDisplayName');
} else {
  console.error('Failed to find oldGetSvc');
}

if (s.includes(normalize(oldNonSuper))) {
  s = s.replace(normalize(oldNonSuper), normalize(newNonSuper));
  console.log('Replaced nonSuperAdmins');
} else {
  console.error('Failed to find oldNonSuper');
}

s = s.replace('{getServiceDisplayName(user.assignedService)}', '{getServiceDisplayName(user)}');
console.log('Replaced line 1740 getServiceDisplayName');

fs.writeFileSync(targetPath, s, 'utf8');
console.log('Successfully saved SuperAdminDashboard.jsx');

