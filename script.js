function randomQueueNumber() {
  return Math.floor(100 + Math.random() * 900);
}

function showLoginMessage(message) {
  var loginMessage = document.getElementById('loginMessage');
  if (loginMessage) {
    loginMessage.textContent = message;
  }
}

function showRegisterMessage(message) {
  var registerMessage = document.getElementById('registerMessage');
  if (registerMessage) {
    registerMessage.textContent = message;
  }
}

function showLookupResult(message, isError) {
  var lookupResult = document.getElementById('lookupResult');
  if (lookupResult) {
    lookupResult.textContent = message;
    lookupResult.style.color = isError ? '#d0454c' : '#1f6f8b';
  }
}

function getQueueData() {
  var raw = localStorage.getItem('puskesmasQueueData');
  if (!raw) {
    return [];
  }
  try {
    return JSON.parse(raw) || [];
  } catch (e) {
    return [];
  }
}

function saveQueueData(entries) {
  localStorage.setItem('puskesmasQueueData', JSON.stringify(entries));
}

function findQueueEntry(key) {
  var normalized = key.trim().toLowerCase();
  return getQueueData().reverse().find(function (entry) {
    return entry.email.toLowerCase() === normalized || entry.phone.toLowerCase() === normalized;
  });
}

var loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    showLoginMessage('Login berhasil. Anda akan diarahkan...');
    setTimeout(function () {
      window.location.href = 'index.html';
    }, 1000);
  });
}

var registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var fullName = document.getElementById('fullName').value.trim();
    var email = document.getElementById('registerEmail').value.trim();
    var phone = document.getElementById('phone').value.trim();
    var service = document.getElementById('service').value;
    if (!fullName || !service || !email || !phone) {
      showRegisterMessage('Lengkapi semua data dulu ya.');
      return;
    }
    var queueNumber = randomQueueNumber();
    var entries = getQueueData();
    entries.push({
      name: fullName,
      email: email,
      phone: phone,
      service: service,
      number: queueNumber,
      createdAt: new Date().toISOString()
    });
    saveQueueData(entries);
    window.location.href = 'queue.html?name=' + encodeURIComponent(fullName) + '&service=' + encodeURIComponent(service) + '&number=' + queueNumber;
  });
}

var lookupForm = document.getElementById('lookupForm');
if (lookupForm) {
  lookupForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var lookupKey = document.getElementById('lookupKey').value.trim();
    if (!lookupKey) {
      showLookupResult('Masukkan email atau nomor telepon Anda.');
      return;
    }
    var entry = findQueueEntry(lookupKey);
    if (!entry) {
      showLookupResult('Nomor antrean tidak ditemukan. Pastikan email atau telepon sudah benar.', true);
      return;
    }
    showLookupResult('Nama: ' + entry.name + '\nNomor antrean: ' + entry.number + '\nLayanan: ' + entry.service, false);
  });
}

var queueInfo = document.getElementById('queueInfo');
if (queueInfo) {
  var params = new URLSearchParams(window.location.search);
  var name = params.get('name') || 'Bapak/Ibu';
  var service = params.get('service') || 'Layanan Puskesmas';
  var number = params.get('number') || '000';
  queueInfo.innerHTML = '<p>Terima kasih, ' + name + '.</p>' +
    '<p class="queue-number">' + number + '</p>' +
    '<p>Anda sudah terdaftar untuk <strong>' + service + '</strong>.</p>' +
    '<p>Tunggu panggilan dari petugas.</p>';
}
