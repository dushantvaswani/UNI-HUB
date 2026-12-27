// Event QR code generator for the UniHub demonstration portal.

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('qrForm');
  if (!form) {
    return;
  }

  const events = {
    'welcome-week': {
      name: 'Welcome Week',
      date: 'To be announced',
      venue: '2nd February 2027',
      info: 'Meet new students and explore campus.'
    },
    'technology-exhibition': {
      name: 'Technology Exhibition',
      date: '1st January 2027',
      venue: 'Innovation Centre',
      info: 'Explore student projects and demonstrations.'
    },
    'sports-day': {
      name: 'Sports Day',
      date: '4th February 2027',
      venue: 'Sports Ground',
      info: 'Take part in campus sports activities.'
    }
  };

  const select = document.getElementById('eventSelect');
  const name = document.getElementById('eventName');
  const date = document.getElementById('eventDate');
  const venue = document.getElementById('eventVenue');
  const info = document.getElementById('eventInfo');
  const output = document.getElementById('qrOutput');
  const message = document.getElementById('qrMessage');
  const download = document.getElementById('downloadQr');
  const resetBtn = document.getElementById('resetQr');
  let currentDataUrl = '';

  function clearQr(messageText = 'Choose an event and select Generate QR Code.') {
    output.replaceChildren();
    currentDataUrl = '';
    download.disabled = true;
    message.textContent = messageText;
  }

  function fillEvent() {
    const event = events[select.value];
    name.value = event ? event.name : '';
    date.value = event ? event.date : 'Select an event';
    venue.value = event ? event.venue : '';
    info.value = event ? event.info : '';
    clearQr();
  }

  select.addEventListener('change', fillEvent);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const event = events[select.value];

    if (!event) {
      clearQr('Please choose a campus event first.');
      return;
    }

    if (typeof QRCode === 'undefined') {
      clearQr('QR library could not load. Check your internet connection and reload this page.');
      return;
    }

    const payload = [
      'UniHub Campus Event',
      'Event: ' + event.name,
      'Date: ' + event.date,
      'Venue: ' + event.venue,
      'Information: ' + event.info
    ].join('\n');

    output.replaceChildren();
    const holder = document.createElement('div');
    output.appendChild(holder);

    new QRCode(holder, {
      text: payload,
      width: 220,
      height: 220,
      colorDark: '#14213d',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });

    setTimeout(() => {
      const canvas = holder.querySelector('canvas');
      const image = holder.querySelector('img');

      if (canvas) {
        currentDataUrl = canvas.toDataURL('image/png');
      } else if (image && image.src) {
        currentDataUrl = image.src;
      }

      if (currentDataUrl) {
        download.disabled = false;
        message.textContent = 'QR code generated for ' + event.name + '.';
        try {
          localStorage.setItem(
            'unihub_last_event_qr',
            JSON.stringify({ ...event, generatedAt: new Date().toISOString() })
          );
        } catch (err) {
          // Ignore storage quota or private browsing errors.
        }
      } else {
        message.textContent = 'QR code could not be prepared. Please try again.';
      }
    }, 150);
  });

  download.addEventListener('click', () => {
    if (!currentDataUrl) {
      return;
    }
    const link = document.createElement('a');
    link.href = currentDataUrl;
    link.download = 'unihub-' + select.value + '-qr.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    name.value = '';
    date.value = 'Select an event';
    venue.value = '';
    info.value = '';
    clearQr();
  });
});
