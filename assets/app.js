/* ==========================================================================
   나눔철거 — 공통 스크립트
   1) 헤더 스크롤 그림자  2) 모바일 메뉴  3) 상담 폼 폴백  4) 게시판 렌더링
   ========================================================================== */
(function () {
  'use strict';

  /* ── 1. 헤더 스크롤 상태 ─────────────────────────────────────────────── */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── 2. 모바일 메뉴 ───────────────────────────────────────────────────── */
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('primaryNav');
  if (toggle && nav) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        setMenu(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1040 && nav.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ── 3. 상담 폼: Formspree AJAX 전송 (성공 카드 / 실패 시 전화 폴백) ─── */
  var form = document.getElementById('consultForm');
  if (form) {
    var fallback = document.getElementById('formFallback');
    var success = document.getElementById('formSuccess');
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitHTML = submitBtn ? submitBtn.innerHTML : '';
    var sending = false;

    var showNotice = function (box) {
      if (!box) return;
      box.hidden = false;
      if (box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (box.focus) box.focus({ preventScroll: true });
    };

    form.addEventListener('submit', function (e) {
      var action = (form.getAttribute('action') || '').trim();
      if (!action || action === '#') {
        /* 엔드포인트가 비어 있으면 전송하지 않고 전화·문자 안내 */
        e.preventDefault();
        showNotice(fallback);
        return;
      }
      if (sending) { e.preventDefault(); return; }
      /* fetch/FormData가 없는 구형 브라우저는 기본 POST 전송을 그대로 사용 */
      if (!window.fetch || !window.FormData) return;
      e.preventDefault();
      if (fallback) fallback.hidden = true;
      if (success) success.hidden = true;
      sending = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '접수 중…';
      }

      fetch(action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json().catch(function () { return {}; });
        })
        .then(function () {
          form.reset();
          form.classList.add('is-sent');
          showNotice(success);
        })
        .catch(function () {
          showNotice(fallback);
        })
        .then(function () {
          sending = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = submitHTML;
          }
        });
    });
  }

  /* ── 4. 게시판 (board.html) ──────────────────────────────────────────── */
  var grid = document.getElementById('boardGrid');
  if (!grid) return;

  var modal = document.getElementById('postModal');
  var modalBox = modal ? modal.querySelector('.modal') : null;
  var modalClose = document.getElementById('modalClose');
  var state = {
    posts: [],
    cats: ['전체'],
    cat: '전체',
    view: 'card',
    lastFocus: null
  };

  try {
    var savedView = localStorage.getItem('nanum-board-view');
    if (savedView === 'list' || savedView === 'card') state.view = savedView;
  } catch (err) { /* 저장소를 못 쓰는 환경은 기본 카드 보기 */ }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtDate(d) {
    if (!d) return '';
    var parts = String(d).split('-');
    if (parts.length >= 3) return parts[0] + '.' + parts[1] + '.' + parts[2];
    if (parts.length === 2) return parts[0] + '.' + parts[1];
    return d;
  }

  var ICON_PIN = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>';
  var ICON_AREA = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h7v7H3z"/><path d="M14 14h7v7h-7z"/><path d="M14 3h7v7h-7z" opacity=".45"/><path d="M3 14h7v7H3z" opacity=".45"/></svg>';
  var ICON_CLOCK = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var ICON_CAL = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>';
  var ICON_ARROW = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON_CHECK = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';

  function metaChips(post) {
    var out = '';
    if (post.location) out += '<span>' + ICON_PIN + esc(post.location) + '</span>';
    if (post.area) out += '<span>' + ICON_AREA + esc(post.area) + '</span>';
    if (post.duration) out += '<span>' + ICON_CLOCK + esc(post.duration) + '</span>';
    return out;
  }

  function cardHTML(post) {
    var id = esc(post.id);
    var cat = esc(post.category || '공지');
    var title = esc(post.title || '');
    var excerpt = esc(post.excerpt || '');
    var thumbClass = 'post-thumb';
    var img = '';
    if (post.imageBefore && post.image) {
      thumbClass = 'post-thumb post-thumb--ba';
      img = '<span class="ba-pair">' +
        '<span class="ba-item"><img src="' + esc(post.imageBefore) + '" alt="' + esc((post.title || '') + ' 시공 전') + '" width="800" height="520"><span class="ba-tag">시공 전</span></span>' +
        '<span class="ba-item"><img src="' + esc(post.image) + '" alt="' + esc((post.title || '') + ' 시공 후') + '" width="800" height="520"><span class="ba-tag ba-tag--after">시공 후</span></span>' +
        '</span>';
    } else if (post.image) {
      img = '<img src="' + esc(post.image) + '" alt="' + esc(post.title || '') + ' 이미지" width="800" height="520">';
    }
    var foot = '';
    if (post.date) foot = '<span class="post-date">' + esc(fmtDate(post.date)) + '</span>';
    else if (post.workType) foot = '<span class="post-date">' + esc(post.workType) + '</span>';
    else foot = '<span class="post-date"></span>';

    return '' +
      '<article class="post-card" data-category="' + cat + '">' +
        '<a class="' + thumbClass + '" href="board.html?post=' + id + '" data-post="' + id + '" aria-label="' + title + ' 상세 보기">' +
          img +
          '<span class="post-cat" data-cat="' + cat + '">' + cat + '</span>' +
        '</a>' +
        '<div class="post-body">' +
          '<div class="post-meta">' + metaChips(post) + '</div>' +
          '<h3><a href="board.html?post=' + id + '" data-post="' + id + '">' + title + '</a></h3>' +
          '<p class="post-excerpt">' + excerpt + '</p>' +
          '<div class="post-foot">' + foot +
            '<a class="post-more" href="board.html?post=' + id + '" data-post="' + id + '">자세히 보기 ' + ICON_ARROW + '</a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function sortedPosts() {
    return state.posts.slice().sort(function (a, b) {
      var ao = typeof a.order === 'number' ? a.order : 999;
      var bo = typeof b.order === 'number' ? b.order : 999;
      return ao - bo;
    });
  }

  function visiblePosts() {
    var list = sortedPosts();
    if (state.cat === '전체') return list;
    return list.filter(function (p) { return p.category === state.cat; });
  }

  function renderFilters() {
    var wrap = document.getElementById('boardFilters');
    if (!wrap) return;
    var all = sortedPosts();
    var html = '';
    state.cats.forEach(function (cat) {
      var count = cat === '전체' ? all.length : all.filter(function (p) { return p.category === cat; }).length;
      html += '<button class="filter-btn" type="button" data-cat="' + esc(cat) + '" aria-pressed="' + (state.cat === cat ? 'true' : 'false') + '">' +
        esc(cat) + ' <span class="count">' + count + '</span></button>';
    });
    wrap.innerHTML = html;
  }

  function renderBoard() {
    var list = visiblePosts();
    grid.classList.toggle('is-list', state.view === 'list');
    var countEl = document.getElementById('boardCount');
    if (countEl) countEl.innerHTML = '총 <strong>' + list.length + '</strong>건';
    if (!list.length) {
      grid.innerHTML = '<div class="board-empty"><strong>아직 등록된 글이 없습니다.</strong>다른 카테고리를 선택해 보세요.</div>';
      return;
    }
    grid.innerHTML = list.map(cardHTML).join('');
  }

  function setView(view) {
    state.view = view;
    try { localStorage.setItem('nanum-board-view', view); } catch (err) {}
    var bCard = document.getElementById('viewCard');
    var bList = document.getElementById('viewList');
    if (bCard) bCard.setAttribute('aria-pressed', view === 'card' ? 'true' : 'false');
    if (bList) bList.setAttribute('aria-pressed', view === 'list' ? 'true' : 'false');
    renderBoard();
  }

  function setCat(cat, pushUrl) {
    state.cat = cat;
    var btns = document.querySelectorAll('#boardFilters .filter-btn');
    Array.prototype.forEach.call(btns, function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-cat') === cat ? 'true' : 'false');
    });
    renderBoard();
    if (pushUrl) {
      var url = new URL(window.location.href);
      if (cat === '전체') url.searchParams.delete('cat');
      else url.searchParams.set('cat', cat);
      history.replaceState(null, '', url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : ''));
    }
  }

  /* 상세 모달 */
  function findPost(id) {
    for (var i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === id) return state.posts[i];
    }
    return null;
  }

  function openPost(id) {
    var post = findPost(id);
    if (!post || !modal) return;
    state.lastFocus = document.activeElement;

    var catEl = document.getElementById('modalCat');
    catEl.textContent = post.category || '공지';
    catEl.setAttribute('data-cat', post.category || '공지');

    var imgEl = document.getElementById('modalImg');
    if (post.image) {
      imgEl.src = post.image;
      imgEl.alt = (post.title || '') + ' 이미지';
      imgEl.hidden = false;
    } else {
      imgEl.hidden = true;
    }

    var compareEl = document.getElementById('modalCompare');
    if (compareEl) {
      if (post.imageBefore && post.image) {
        var bImg = document.getElementById('modalBeforeImg');
        var aImg = document.getElementById('modalAfterImg');
        if (bImg) { bImg.src = post.imageBefore; bImg.alt = (post.title || '') + ' 시공 전'; }
        if (aImg) { aImg.src = post.image; aImg.alt = (post.title || '') + ' 시공 후'; }
        compareEl.hidden = false;
      } else {
        compareEl.hidden = true;
      }
    }

    document.getElementById('modalTitle').textContent = post.title || '';
    document.getElementById('modalMeta').innerHTML = metaChips(post);

    var contentEl = document.getElementById('modalContent');
    var body = Array.isArray(post.body) ? post.body : (post.body ? [post.body] : []);
    contentEl.innerHTML = body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');

    var pointsWrap = document.getElementById('modalPoints');
    var pointsList = document.getElementById('modalPointsList');
    var points = Array.isArray(post.highlights) ? post.highlights : [];
    if (points.length) {
      pointsWrap.hidden = false;
      pointsList.innerHTML = points.map(function (p) {
        return '<li>' + ICON_CHECK + '<span>' + esc(p) + '</span></li>';
      }).join('');
    } else {
      pointsWrap.hidden = true;
      pointsList.innerHTML = '';
    }

    modal.hidden = false;
    document.body.classList.add('modal-open');
    modal.scrollTop = 0;
    if (modalClose) modalClose.focus();

    var url = new URL(window.location.href);
    url.searchParams.set('post', post.id);
    history.replaceState(null, '', url.pathname + '?' + url.searchParams.toString());
  }

  function closePost() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    var url = new URL(window.location.href);
    url.searchParams.delete('post');
    history.replaceState(null, '', url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : ''));
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  /* 이벤트 연결 */
  grid.addEventListener('click', function (e) {
    var link = e.target.closest('[data-post]');
    if (link) {
      e.preventDefault();
      openPost(link.getAttribute('data-post'));
    }
  });

  var filtersWrap = document.getElementById('boardFilters');
  if (filtersWrap) {
    filtersWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (btn) setCat(btn.getAttribute('data-cat'), true);
    });
  }

  var viewCard = document.getElementById('viewCard');
  var viewList = document.getElementById('viewList');
  if (viewCard) viewCard.addEventListener('click', function () { setView('card'); });
  if (viewList) viewList.addEventListener('click', function () { setView('list'); });

  if (modal) {
    if (modalClose) modalClose.addEventListener('click', closePost);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closePost();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closePost();
    });
    /* 간단한 포커스 가두기 */
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || modal.hidden) return;
      var focusables = modalBox.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* 데이터 불러오기: data/posts.json → (file:// 등 실패 시) 내장 데이터 */
  function boot(data) {
    state.posts = (data && Array.isArray(data.posts)) ? data.posts : [];
    state.cats = ['전체'];
    state.posts.forEach(function (p) {
      if (p.category && state.cats.indexOf(p.category) === -1) state.cats.push(p.category);
    });

    var params = new URLSearchParams(window.location.search);
    var catParam = params.get('cat');
    if (catParam && state.cats.indexOf(catParam) !== -1) state.cat = catParam;

    renderFilters();
    setView(state.view);
    if (catParam && state.cats.indexOf(catParam) !== -1) setCat(catParam, false);

    var postParam = params.get('post');
    if (postParam && findPost(postParam)) openPost(postParam);
  }

  fetch('data/posts.json', { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(boot)
    .catch(function () {
      boot(window.NANUM_POSTS || { posts: [] });
    });
})();
