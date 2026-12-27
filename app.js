// Shared interactions for the UniHub demonstration portal.

function showToast(message) {
  const old = document.querySelector('.toast');
  if (old) {
    old.remove();
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2600);
}

function getStudent() {
  try {
    return JSON.parse(localStorage.getItem('unihub_student') || 'null');
  } catch (err) {
    return null;
  }
}

function getAdmin() {
  try {
    return JSON.parse(localStorage.getItem('unihub_admin') || 'null');
  } catch (err) {
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Dashboard welcome banner
  const student = getStudent();
  const admin = getAdmin();
  const activeUser = localStorage.getItem('unihub_active_user');
  const welcome = document.getElementById('studentWelcome');

  if (welcome) {
    if (activeUser === 'admin' && admin) {
      welcome.textContent =
        'Welcome, Admin ' + admin.name + ' (' + admin.adminId + ' · ' + admin.department + ').';
    } else if (student) {
      welcome.textContent = 'Welcome, ' + student.name + ' (' + student.sid + ').';
    }
  }

  // Student Registration Form
  const register = document.getElementById('registerForm');
  if (register) {
    register.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(register);
      const account = {
        name: String(f.get('name') || '').trim(),
        email: String(f.get('email') || '').trim(),
        sid: String(f.get('sid') || '').trim(),
        password: String(f.get('password') || '')
      };
      localStorage.setItem('unihub_student', JSON.stringify(account));
      localStorage.setItem('unihub_active_user', 'student');
      showToast('Demo account created in this browser.');
      setTimeout(() => {
        location.href = 'dashboard.html';
      }, 700);
    });
  }

  // Student Login Form
  const login = document.getElementById('loginForm');
  if (login) {
    login.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(login);
      const email = String(f.get('email') || '').trim();
      const password = String(f.get('password') || '');
      const saved = getStudent();

      if (saved && saved.email === email && saved.password === password) {
        localStorage.setItem('unihub_active_user', 'student');
        showToast('Demo login successful.');
        setTimeout(() => {
          location.href = 'dashboard.html';
        }, 700);
      } else {
        showToast('Account not found. Register in this browser first.');
      }
    });
  }

  // Admin Login Form
  const adminForm = document.getElementById('adminLoginForm');
  if (adminForm) {
    adminForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('adminName').value.trim();
      const adminId = document.getElementById('adminId').value.trim();
      const email = document.getElementById('adminEmail').value.trim();
      const department = document.getElementById('adminDept').value;
      const password = document.getElementById('adminPassword').value;
      const msg = document.getElementById('adminMsg');

      if (!name || !adminId || !email || !department || !password) {
        msg.textContent = 'Please fill in all fields.';
        msg.className = 'msg-error';
        showToast('Please fill in all fields.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = 'Please enter a valid email address.';
        msg.className = 'msg-error';
        showToast('Please enter a valid email address.');
        return;
      }

      if (password.length < 6) {
        msg.textContent = 'Password must be at least 6 characters long.';
        msg.className = 'msg-error';
        showToast('Password must be at least 6 characters long.');
        return;
      }

      const adminAccount = {
        name: name,
        adminId: adminId,
        email: email,
        department: department,
        role: 'admin'
      };
      localStorage.setItem('unihub_admin', JSON.stringify(adminAccount));
      localStorage.setItem('unihub_active_user', 'admin');

      msg.textContent = 'Admin login successful! Redirecting to dashboard...';
      msg.className = 'msg-success';
      showToast('Admin demo login successful.');

      setTimeout(() => {
        location.href = 'dashboard.html';
      }, 700);
    });
  }

  // Contact Form
  const contact = document.getElementById('contactForm');
  if (contact) {
    contact.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thank you. Demo message recorded locally.');
      contact.reset();
    });
  }

  // Discussion Forum Posts
  const post = document.getElementById('postForm');
  if (post) {
    post.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(post);
      const savedPosts = JSON.parse(localStorage.getItem('unihub_posts') || '[]');
      const author = (activeUser === 'admin' && admin)
        ? admin.name + ' (Admin)'
        : (student ? student.name : 'Student');

      savedPosts.unshift({
        name: author,
        text: String(f.get('post') || '').trim()
      });
      localStorage.setItem('unihub_posts', JSON.stringify(savedPosts));
      showToast('Post saved in this browser.');
      location.reload();
    });
  }

  const postsContainer = document.getElementById('posts');
  if (postsContainer) {
    const savedPosts = JSON.parse(localStorage.getItem('unihub_posts') || '[]');
    savedPosts.forEach((p) => {
      const article = document.createElement('article');
      article.className = 'chat-post';

      const strong = document.createElement('strong');
      strong.textContent = p.name;

      const para = document.createElement('p');
      para.textContent = p.text;

      article.append(strong, para);
      postsContainer.prepend(article);
    });
  }

  // Live Search: Faculty
  const faculty = document.getElementById('facultySearch');
  if (faculty) {
    faculty.addEventListener('input', () => {
      const query = faculty.value.toLowerCase();
      document.querySelectorAll('#facultyCards .person').forEach((card) => {
        card.hidden = !card.textContent.toLowerCase().includes(query);
      });
    });
  }

  // Live Search: Courses
  const courses = document.getElementById('courseSearch');
  if (courses) {
    courses.addEventListener('input', () => {
      const query = courses.value.toLowerCase();
      document.querySelectorAll('#courseTable tbody tr').forEach((row) => {
        row.hidden = !row.textContent.toLowerCase().includes(query);
      });
    });
  }

  // Live Search: Library
  const library = document.getElementById('librarySearch');
  if (library) {
    library.addEventListener('input', () => {
      const query = library.value.toLowerCase();
      document.querySelectorAll('.library-item').forEach((item) => {
        item.hidden = !item.textContent.toLowerCase().includes(query);
      });
    });
  }

  // Societies Join Buttons
  document.querySelectorAll('.join-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast('Interest recorded for ' + btn.dataset.name + ' (demo).');
    });
  });

  // Campus Events Interest Buttons
  document.querySelectorAll('.interest-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.textContent = 'Interested ✓';
      btn.disabled = true;
      showToast('Your interest has been recorded.');
    });
  });

  // Notification Read Buttons
  document.querySelectorAll('.read-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.notice').classList.remove('unread');
      btn.textContent = 'Read';
    });
  });

  const readAll = document.getElementById('readAll');
  if (readAll) {
    readAll.addEventListener('click', () => {
      document.querySelectorAll('#notificationList .notice').forEach((notice) => {
        notice.classList.remove('unread');
        const btn = notice.querySelector('.read-btn');
        if (btn) {
          btn.textContent = 'Read';
        }
      });
    });
  }

  // Assignment Status Dropdowns
  document.querySelectorAll('.assignment-status').forEach((sel) => {
    sel.addEventListener('change', () => {
      showToast('Assignment status changed to ' + sel.value + '.');
    });
  });
});
