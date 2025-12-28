// Dashboard Functionality
function initDashboard() {
  // DOM Elements
  const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
  const sections = document.querySelectorAll('.dashboard-section');
  const newProjectBtn = document.getElementById('new-project-btn');
  const newProjectModal = document.getElementById('new-project-modal');
  const changePasswordBtn = document.getElementById('change-password-btn');
  const changePasswordModal = document.getElementById('change-password-modal');
  const logoutBtn = document.getElementById('logout-btn');
  const deleteAccountBtn = document.getElementById('delete-account-btn');
  const modalCloseBtns = document.querySelectorAll('.modal-close, .modal-close-btn');
  const newProjectForm = document.getElementById('new-project-form');
  const changePasswordForm = document.getElementById('change-password-form');
  const profileForm = document.getElementById('profile-form');
  const newPasswordInput = document.getElementById('new-password');
  const strengthBars = document.querySelectorAll('.strength-bar');
  const strengthText = document.querySelector('.strength-text');

  // Load user data
  const currentUser = JSON.parse(localStorage.getItem('roomai-current-user'));
  if (currentUser) {
    document.getElementById('user-name').textContent = currentUser.name;
    document.getElementById('user-email').textContent = currentUser.email;
    document.getElementById('profile-name').value = currentUser.name;
    document.getElementById('profile-email').value = currentUser.email;
  }

  // Section switching
  sidebarLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Update active link
      sidebarLinks.forEach(l => l.classList.remove('active'));
      this.classList.add('active');
      
      // Show corresponding section
      const sectionId = this.dataset.section + '-section';
      sections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
          section.classList.add('active');
        }
      });
    });
  });

  // Modal controls
  newProjectBtn.addEventListener('click', function() {
    newProjectModal.classList.add('active');
  });

  changePasswordBtn.addEventListener('click', function() {
    changePasswordModal.classList.add('active');
  });

  modalCloseBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      newProjectModal.classList.remove('active');
      changePasswordModal.classList.remove('active');
    });
  });

  // Logout
  logoutBtn.addEventListener('click', function() {
    localStorage.removeItem('roomai-auth-token');
    localStorage.removeItem('roomai-current-user');
    window.location.href = '../auth/login.html';
  });

  // Delete account
  deleteAccountBtn.addEventListener('click', function() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // In a real app, this would be an API call
      const users = JSON.parse(localStorage.getItem('roomai-users')) || [];
      const updatedUsers = users.filter(u => u.email !== currentUser.email);
      localStorage.setItem('roomai-users', JSON.stringify(updatedUsers));
      
      localStorage.removeItem('roomai-auth-token');
      localStorage.removeItem('roomai-current-user');
      window.location.href = '../';
    }
  });

  // New project form
  newProjectForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const projectName = document.getElementById('project-name').value;
    const roomType = document.getElementById('project-room').value;
    const designStyle = document.getElementById('project-style').value;
    const description = document.getElementById('project-description').value;
    
    // In a real app, this would save to a database
    const projects = JSON.parse(localStorage.getItem('roomai-projects')) || [];
    const newProject = {
      id: 'project-' + Date.now(),
      name: projectName,
      roomType,
      designStyle,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: [],
      totalCost: 0
    };
    
    projects.push(newProject);
    localStorage.setItem('roomai-projects', JSON.stringify(projects));
    
    // Close modal and show success
    newProjectModal.classList.remove('active');
    alert('Project created successfully!');
    this.reset();
    
    // In a real app, you would redirect to the project editor
    // window.location.href = `../ar/?project=${newProject.id}`;
  });

  // Change password form
  changePasswordForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    // Validate
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    
    if (newPassword.length < 8) {
      alert('Password must be at least 8 characters');
      return;
    }
    
    // In a real app, this would verify current password with server
    if (currentUser && currentPassword === currentUser.password) {
      // Update password
      currentUser.password = newPassword;
      localStorage.setItem('roomai-current-user', JSON.stringify(currentUser));
      
      // Update in users array
      const users = JSON.parse(localStorage.getItem('roomai-users')) || [];
      const userIndex = users.findIndex(u => u.email === currentUser.email);
      if (userIndex !== -1) {
        users[userIndex].password = newPassword;
        localStorage.setItem('roomai-users', JSON.stringify(users));
      }
      
      // Show success
      alert('Password updated successfully!');
      changePasswordModal.classList.remove('active');
      this.reset();
    } else {
      alert('Current password is incorrect');
    }
  });

  // Profile form
  profileForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('profile-name').value;
    const email = document.getElementById('profile-email').value;
    const phone = document.getElementById('profile-phone').value;
    const address = document.getElementById('profile-address').value;
    
    // Update current user
    if (currentUser) {
      currentUser.name = name;
      currentUser.email = email;
      currentUser.phone = phone;
      currentUser.address = address;
      
      localStorage.setItem('roomai-current-user', JSON.stringify(currentUser));
      
      // Update in users array
      const users = JSON.parse(localStorage.getItem('roomai-users')) || [];
      const userIndex = users.findIndex(u => u.email === currentUser.email);
      if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('roomai-users', JSON.stringify(users));
      }
      
      // Update UI
      document.getElementById('user-name').textContent = name;
      document.getElementById('user-email').textContent = email;
      
      alert('Profile updated successfully!');
    }
  });

  // Password strength meter
  newPasswordInput.addEventListener('input', function() {
    const password = this.value;
    let strength = 0;
    
    // Length check
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    
    // Complexity checks
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Cap at 3 for our 3-bar display
    strength = Math.min(strength, 3);
    
    // Update UI
    strengthBars.forEach((bar, index) => {
      if (index < strength) {
        bar.style.background = 
          strength === 1 ? '#ff5252' : 
          strength === 2 ? '#ffb74d' : '#4caf50';
      } else {
        bar.style.background = '#e0e0e0';
      }
    });
    
    strengthText.textContent = 
      strength === 0 ? 'Very weak' :
      strength === 1 ? 'Weak' :
      strength === 2 ? 'Moderate' : 'Strong';
  });

  // Close modals when clicking outside
  window.addEventListener('click', function(e) {
    if (e.target === newProjectModal) {
      newProjectModal.classList.remove('active');
    }
    if (e.target === changePasswordModal) {
      changePasswordModal.classList.remove('active');
    }
  });
}

// Initialize dashboard
initDashboard();