const $ = id => document.getElementById(id);
const brands = window.SMART_SENIOR_VIDEOS;
const video = $('video');

video.defaultPlaybackRate = 0.5;
video.playbackRate = 0.5;
video.muted = true;

let selected;

// 브랜드 선택 버튼
brands.forEach(b => {
  const button = document.createElement('button');
  button.className = 'brand';
  button.innerHTML = `
    <span class="mark ${b.color}" aria-hidden="true">${b.symbol}</span>
    <span>
      <strong>${b.name}</strong>
      <small>${b.src ? '안내 영상 보기' : '영상 준비 중'}</small>
    </span>
    <span class="arrow" aria-hidden="true">→</span>
  `;

  button.addEventListener('click', () => {
    selected = button;
    location.hash = b.id;
  });

  $('brands').append(button);
});

// 브랜드별 화면 이동
function route() {
  const brand = brands.find(
    item => '#' + item.id === location.hash
  );

  video.pause();
  video.removeAttribute('src');
  video.replaceChildren();
  video.load();

  $('home').hidden = !!brand;
  $('lesson').hidden = !brand;
  $('player-status').textContent = '';

  if (brand) {
    $('lesson-title').textContent =
      brand.name + ' 키오스크 사용법';
    $('lesson-desc').textContent =
      '화면을 보며 천천히 따라 해보세요.';

    $('waiting').hidden = !!brand.src;
    $('player-area').hidden = !brand.src;

    if (brand.src) {
      video.src = brand.src;

      if (brand.captions) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.srclang = 'ko';
        track.label = '한국어 자막';
        track.src = brand.captions;
        track.default = true;
        video.append(track);
      }

      video.load();
      video.playbackRate = 0.5;
      video.muted = true;
    }
  }

  showStepPhotos(brand);
  placeFlowerGuide();

  window.scrollTo(0, 0);

  if (brand) {
    $('lesson-title').focus();
  } else if (selected) {
    selected.focus();
  }
}

// 처음 화면으로
function home() {
  if (location.hash) {
    location.hash = '';
  } else {
    route();
  }
}

$('back').addEventListener('click', home);

$('logo').addEventListener('click', event => {
  event.preventDefault();
  home();
});

// 글씨 크기 변경
$('size').addEventListener('click', () => {
  const large =
    document.documentElement.classList.toggle('large');

  $('size').setAttribute('aria-pressed', String(large));
  $('size').textContent =
    large ? '기본 글씨로 －' : '글씨 더 크게 ＋';
});

// 영상 재생
async function play() {
  try {
    await video.play();
    $('player-status').textContent = '';
  } catch {
    $('player-status').textContent =
      '영상을 재생할 수 없어요. 잠시 후 다시 시도해주세요.';
  }
}

$('play').addEventListener('click', play);

$('pause').addEventListener('click', () => {
  video.pause();
});

$('restart').addEventListener('click', () => {
  video.currentTime = 0;
  play();
});

video.addEventListener('error', () => {
  if (!video.getAttribute('src')) return;

  $('player-status').textContent =
    '영상을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해주세요.';
});

// 브랜드별 순서 사진
function showStepPhotos(brand) {
  $('step-photos')?.remove();

  if (!brand?.images?.length) return;

  const section = document.createElement('section');
  section.id = 'step-photos';
  section.style.margin = '40px 0';

  const title = document.createElement('h2');
  title.textContent = '사진으로 천천히 따라 하기';

  const guide = document.createElement('p');
  guide.textContent = '사진을 누르면 크게 볼 수 있어요.';

  section.append(title, guide);

  brand.images.forEach((src, index) => {
    const figure = document.createElement('figure');
    figure.style.margin = '32px 0';

    const caption = document.createElement('h3');
    caption.textContent = `${index + 1}단계`;

    const link = document.createElement('a');
    link.href = src;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute(
      'aria-label',
      `${index + 1}단계 사진 크게 보기 (새 탭)`
    );

    const img = document.createElement('img');
    img.src = src;
    img.alt = `${brand.name} 주문 안내 ${index + 1}단계`;
    img.loading = 'lazy';
    img.style.cssText =
      'display:block;width:100%;max-width:700px;' +
      'height:auto;border:2px solid #dedbd3;' +
      'border-radius:16px';

    link.append(img);
    figure.append(caption, link);
    section.append(figure);
  });

  $('lesson').append(section);
}

// 꽃 친구 안내: 영상 아래, 단계 사진 위
function placeFlowerGuide() {
  const guide = document.querySelector('.hero');

  if (!guide) return;

  if (!$('lesson').hidden) {
    $('player-area').insertAdjacentElement('afterend', guide);
  } else {
    $('home').prepend(guide);
  }
}

// 주소에 맞는 화면 표시
window.addEventListener('hashchange', route);
route();
