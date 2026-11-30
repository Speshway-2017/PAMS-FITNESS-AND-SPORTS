const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add membersSubmenuOpen and membersSubView states
const oldStateHook = `  const [sportsSubmenuOpen, setSportsSubmenuOpen] = useState(true);
  const [sportsSubView, setSportsSubView] = useState('all'); // 'all' | 'categories'
  const [selectedSportCategory, setSelectedSportCategory] = useState('All');`;

const newStateHook = `  const [sportsSubmenuOpen, setSportsSubmenuOpen] = useState(true);
  const [sportsSubView, setSportsSubView] = useState('all'); // 'all' | 'categories'
  const [selectedSportCategory, setSelectedSportCategory] = useState('All');
  const [membersSubmenuOpen, setMembersSubmenuOpen] = useState(true);
  const [membersSubView, setMembersSubView] = useState('all'); // 'all' | 'admin' | 'receptionist' | 'coach' | 'athletes'`;

if (!content.includes(newStateHook)) {
  content = content.replace(oldStateHook, newStateHook);
  console.log('1. Updated state hooks.');
} else {
  console.log('1. State hooks already updated.');
}

// 2. Replace sidebar members button with submenu dropdown
const oldSidebarMembers = `          {/* Members (Accordion: Admin, Coach, Receptionist) */}
          <button
            type="button"
            className={\`sports-nav-btn \${activeNav === 'members' ? 'active' : ''}\`}
            onClick={() => setActiveNav('members')}
          >
            <div className="sports-nav-btn-left">
              <i className="fa-solid fa-users nav-icon"></i>
              <span>Members</span>
            </div>
            <span className="sports-nav-badge">{adminUsers.length + coachesList.length + receptionistsList.length}</span>
          </button>`;

const newSidebarMembers = `          {/* Members Dropdown (Admin, Receptionist, Coach, Athletes) */}
          <div className="sports-submenu-group">
            <button
              type="button"
              className={\`sports-nav-btn \${activeNav === 'members' ? 'active' : ''}\`}
              onClick={() => {
                setActiveNav('members');
                setMembersSubmenuOpen(!membersSubmenuOpen);
              }}
            >
              <div className="sports-nav-btn-left">
                <i className="fa-solid fa-users nav-icon"></i>
                <span>Members</span>
              </div>
              <i className={\`fa-solid fa-chevron-down submenu-caret \${membersSubmenuOpen ? 'open' : ''}\`}></i>
            </button>

            {membersSubmenuOpen && (
              <div className="sports-submenu-items">
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'all' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('all');
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>All Members</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'admin' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('admin');
                    setAccordionOpen((prev) => ({ ...prev, admin: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'receptionist' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('receptionist');
                    setAccordionOpen((prev) => ({ ...prev, receptionist: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Receptionist</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'coach' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('coach');
                    setAccordionOpen((prev) => ({ ...prev, coach: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Coach</span>
                </button>
                <button
                  type="button"
                  className={\`sports-subnav-btn \${activeNav === 'members' && membersSubView === 'athletes' ? 'active' : ''}\`}
                  onClick={() => {
                    setActiveNav('members');
                    setMembersSubView('athletes');
                    setAccordionOpen((prev) => ({ ...prev, athletes: true }));
                  }}
                >
                  <span className="submenu-bullet"></span>
                  <span>Athletes</span>
                </button>
              </div>
            )}
          </div>`;

if (content.includes(oldSidebarMembers)) {
  content = content.replace(oldSidebarMembers, newSidebarMembers);
  console.log('2. Updated sidebar members dropdown.');
} else {
  console.log('2. Old sidebar members block not matched, searching with normalized whitespace...');
  // Normalized fallback
  const regex = /\{\/\* Members \(Accordion: Admin, Coach, Receptionist\) \*\/\}[\s\S]*?<\/button>/;
  if (regex.test(content)) {
    content = content.replace(regex, newSidebarMembers);
    console.log('2. Updated sidebar members dropdown via regex.');
  } else {
    console.warn('2. Could not find sidebar members button block.');
  }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('File updated successfully.');

