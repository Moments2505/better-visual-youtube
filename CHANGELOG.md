# Changelog / Lịch sử thay đổi

## 0.11.0 — 2026-12-05

### Architecture / Tách riêng hai tiện ích độc lập (Thuần `www.youtube.com`)
- **Separated YouTube Music into its own standalone extension (`Better Visual for YouTube Music`) and restored `Better Visual for YouTube` strictly to desktop `https://www.youtube.com/*`** (`manifest.json`, `src/*`, `scripts/package-release.*`, `_locales/*`, `docs/*`):
  - Removed `https://music.youtube.com/*` from `host_permissions` and `content_scripts`, removed `src/styles/youtube-music.css`, `tests/youtube-music-regressions.js`, the `youtubeMusicEnabled` popup toggle, and all YouTube Music branches across content scripts, settings, and `weather-service.js` so **Better Visual for YouTube** stays 100% focused, lean, and conflict-free on desktop `www.youtube.com`.
  - Preserves every desktop YouTube `v0.9.2` Watch, Shorts, Ambient Light (`1–60 FPS`, zero-storage bridge, SPA/video-swap recovery), Liquid Glass, Optics, and Daylight Sky feature untouched — verified across all 28/28 automated test suites and 9/9 Desktop Watch lifecycle scenarios.
  - All YouTube Music functionality (including the latest 2026 `<ytmusic-miniplayer>` Liquid Glass, flowing GPU waves, daytime sky readability calibration, single-layer `#mini-guide`, and frosted context menus) now lives in the dedicated standalone **Better Visual for YouTube Music** extension with isolated storage (`ylgMusicSettings`) and zero overlap.
- **Tách hoàn toàn YouTube Music sang tiện ích độc lập (`Better Visual for YouTube Music`), đưa `Better Visual for YouTube` về thuần `https://www.youtube.com/*`**: Gỡ bỏ quyền `https://music.youtube.com/*`, tệp `youtube-music.css`, công tắc YouTube Music trong popup và mọi nhánh mã YTM để `Better Visual for YouTube` gọn nhẹ, tối giản quyền và tuyệt đối không xung đột khi chạy song song cùng tiện ích YouTube Music độc lập; giữ nguyên 100% tính năng Watch/Shorts/Ambient Light/Liquid Glass/Optics/Daylight Sky của `v0.9.2` trên `www.youtube.com` (đạt 28/28 bộ kiểm thử tự động và 9/9 kịch bản Desktop Watch).

## 0.10.4 — 2026-12-05

### Live-DOM Hotfix & 2026 Wiz Alignment / Bản vá trực tiếp trên Edge & Đồng bộ DOM YouTube Music 2026
- **Fixed invisible `<video>` in YouTube Music Video Mode, added full 2026 `<ytmusic-miniplayer>` Liquid Glass refraction/Auto-Dim/controls, restored hover animations on `yt-lockup-view-model` Home cards, added GPU-composited Video Ambient waves, and polished Daylight Sky & mini-guide** (`src/styles/youtube-music.css`, `src/ambient/ambient-controller.js`, `src/content/selector-registry.js`, `src/content/navigation.js`, `src/content/tint-sampler.js`, `src/content/card-halo.js`, `src/content/micro-interactions.js`, `src/shared/settings.js`, `tests/youtube-music-regressions.js`):
  - Fixed `<video>` disappearing in Now Playing Video Mode by keeping `.html5-video-container` (`height: 0px`) strictly `overflow: visible !important` while keeping borderless `18px` rounded corners on real sized player boxes (`ytmusic-player`, `#song-video`, `#movie_player`, `.song-media-controls`, `video.html5-main-video`).
  - Added full crystal Liquid Glass, Ambient Rim sync, Immersive Cinema Auto-Dim, scrubbing detection, artwork discovery, and CSS-`scale` hover/press spring animations for YouTube Music's 2026 **`<ytmusic-miniplayer slot="player-bar">`** (`button.ytSpecButtonShapeNextHost`, `input.ytMusicMiniPlayerProgressBar`) alongside legacy `ytmusic-player-bar`, and extended contained `#content[slot="content"]` to `100vh` so scrolling album covers refract directly behind `ytmusic-miniplayer` identically to `ytmusic-nav-bar`.
  - Restored ColorOS spring hover lift + `1.06×` cover zoom on 2026 Home **`yt-lockup-view-model`** cards, added non-clipping `±10px` vertical breathing padding to `ytmusic-carousel ul#items`, removed queue row horizontal shift to keep drag-and-drop intact, and added two `48×27` GPU-composited Video wave canvases (`.ylg-ma-video-wave-a/b`) with balanced full-viewport brightness (`0.78×`) and studio contrast vignette so Video Ambient waves flow continuously without white blowout.
  - Eliminated opaque `rgb(3, 3, 3)` `.background-gradient.ytmusic-browse-response` cutoff via soft `ytmusic-fullbleed-thumbnail-renderer` bottom feathering, centered collapsed `#mini-guide` `60px` pills with `overflow-x: hidden` (zero scrollbar under `Thư viện`), and removed `ytmusic-player-page` transition easing desync & `backdrop-filter` flicker (verified live on running Microsoft Edge + 29/29 automated suites + 9/9 Desktop Watch scenarios).
- **Sửa triệt để lỗi mất `<video>` trên YouTube Music, đồng bộ đầy đủ thanh phát đáy 2026 `<ytmusic-miniplayer>` kính khúc xạ như headbar + Auto-Dim, khôi phục hover/animation cho thẻ Trang chủ `yt-lockup-view-model`, bổ sung sóng Video GPU liên tục & tinh chỉnh Daylight Sky / mini-guide**: Giữ `overflow: visible !important` cho `.html5-video-container` (`height: 0px`) để `<video>` hiển thị sắc nét bo góc 18px không góc đen; hỗ trợ trọn vẹn `<ytmusic-miniplayer slot="player-bar">` mới (kính mờ `12px`, kéo dài vùng cuộn `#content` xuống `100vh` để ảnh bìa khúc xạ ngay dưới thanh phát giống headbar, Auto-Dim, viền Ambient Rim, hover/press bằng CSS `scale`); bật lại hiệu ứng lò xo ColorOS cho thẻ `yt-lockup-view-model` & chống cắt mép trên carousel; bổ sung 2 lớp sóng Video GPU `.ylg-ma-video-wave-a/b` chảy liên tục ngay cả khi pause/ảnh tĩnh kèm cân bằng sáng không cháy trắng; xóa vệt cắt ngang trên Daylight Sky, căn gọn pill `"Trang chủ"` `60px` không còn thanh cuộn ngang và loại bỏ chớp/lệch pha chuyển cảnh trình phát (đã kiểm chứng trực tiếp trên Edge thật + 29/29 bộ test + 9/9 hồi quy YouTube Desktop).

## 0.10.3 — 2026-12-05

### Features & Visual Polish / Tính năng & Hoàn thiện toàn diện YouTube Music
- **Dedicated YouTube Music toggle at top of Popup, 1:1 YouTube Player Ambient brightness/color parity, full ColorOS hover/animations, borderless frames, crystal player bar, sidebar Auto-Dim & stutter-free miniplayer transitions** (`src/popup/popup.html`, `src/popup/popup.css`, `src/popup/popup.js`, `default-settings.json`, `src/shared/settings.js`, `src/content/bootstrap.js`, `src/content/navigation.js`, `src/ambient/ambient-controller.js`, `src/styles/youtube-music.css`, `_locales/*/messages.json`, `tests/youtube-music-regressions.js`):
  - Added a dedicated **YouTube Music** toggle (`youtubeMusicEnabled`, default `true`) right at the top of the popup below the master switch to enable/disable `music.youtube.com` independently of desktop `www.youtube.com` with instant teardown/restore.
  - Matched YouTube Music Ambient Light's `contrast -> brightness -> saturate` filter math and full `opacity = intensity` luminance 1:1 with Desktop YouTube Player while keeping continuous counter-flowing GPU waves (normalized alpha blending + soft-light ripples, removing the brightness-crushing dark vignette).
  - Restored full compositor-only ColorOS spring animations and hover effects across YTM cards (`translate3d(0,-5px,0) scale(1.028)` + cover zoom + Card Halo), Quick Picks/queue rows, filter chips, expanded & collapsed sidebar entries, bottom player bar controls/thumbnail/scrubber, search box, Now Playing artwork, `#side-panel` focus lift, `ytmusic-av-toggle`, action buttons, and menu/popover entrances.
  - Eliminated dark corner triangles & shadow boxes behind rounded video frames (clipping `#song-media-controls` / `.song-media-controls` + borderless `video`), stripped the outer dark rectangle behind `ytmusic-search-box`, matched `ytmusic-player-bar` to `ytmusic-nav-bar`'s crystal Liquid Glass recipe, extended Immersive Cinema Auto-Dim to the left sidebar (`#guide` / `#mini-guide`) and bottom player bar, and added a `420ms` `data-ylg-player-transition="1"` guard in `navigation.js` for stutter-free miniplayer ↔ full player transitions (verified 29/29 automated suites, real-hover Edge Chromium E2E + PNG review, and 9/9 Desktop Watch scenarios).
- **Thêm công tắc bật/tắt riêng YouTube Music ngay đầu Popup, đồng bộ 1:1 độ sáng/màu Ambient Light với YouTube Player, bổ sung đầy đủ Animation & Hover, xóa khung đen góc video/ô tìm kiếm, đồng bộ kính thanh phát đáy như Headbar, Auto-Dim thanh bên & mượt hóa chuyển cảnh trình phát thu nhỏ**: Đặt công tắc `YouTube Music` ngay đầu tùy chọn (tắt gỡ sạch YTM không ảnh hưởng YouTube Desktop), khớp chuẩn 1:1 công thức `contrast/brightness/saturate` và độ sáng với YouTube Player trong khi vẫn chảy sóng liên tục, bổ sung trọn bộ animation lò xo ColorOS + hover cho thẻ/hàng nhạc/chip/sidebar/thanh phát/menu, bo tròn cắt sạch `#song-media-controls` và bỏ bóng đen sau video + bỏ khung chữ nhật tối sau ô tìm kiếm, đồng bộ kính trong `12px` của thanh phát đáy giống headbar, bật Auto-Dim cho cả thanh bên trái/thanh phát và gắn cờ chuyển cảnh `420ms` loại bỏ khựng khi phóng to từ trình phát thu nhỏ (đạt 29/29 bộ test, kiểm thử chuột thật + duyệt ảnh PNG trên Edge Chromium và 9/9 hồi quy YouTube Desktop).

## 0.10.2 — 2026-12-05

### Features / Tính năng mới
- **Continuous flowing wave Ambient Light for YouTube Music (Song Mode & Video Mode)** (`src/ambient/ambient-controller.js`, `src/styles/youtube-music.css`, `tests/youtube-music-regressions.js`):
  - Replaced the static YouTube Music blurred backdrop with a continuous GPU-composited multi-layer liquid wave engine: Song Mode combines a drifting base artwork bed (`18s`, honoring Popup Spread via CSS `scale`), two counter-flowing `screen`-blended organic wave crests (`13s` / `9.5s`, synced across crossfades with zero extra fetches or CORS issues), and two luminous `--ylg-ambient-rim` aurora ribbons (`11s` / `7.5s`) on pairwise coprime periods (`0` main-thread layout thrashing).
  - Upgraded Video Mode `drawMusicVideoFrame()` with hue-pure counter-phase left/right wave swells (excluding dark bottom visualizer bars and avoiding muddy complementary color mixing) behind a gently breathing radially feathered player-aligned halo, layered with `14s` compositor tide and aurora ribbons so even static lyrics videos flow smoothly at native refresh rate.
  - Automatically pauses inactive crossfade slots and cross-mode layers (Song vs Video), drops extra wave layers under Low-FX, and respects reduced motion, forced colors, and background tab suspension (verified 29/29 automated suites, headless Edge wave motion & PNG visual review showing `80.1%` Song / `67.3%` static-Video flow with `0` layouts, 4/4 YTM E2E, and 9/9 Desktop Watch regressions).
- **Nền Ambient Light dạng sóng chảy liên tục cho YouTube Music (cả chế độ Bài hát và Video)**: Thay nền ảnh bìa đứng yên bằng hệ thống sóng màu lỏng đa lớp chạy thuần GPU compositor (`18s / 13s / 9.5s / 11s / 7.5s` nguyên tố cùng nhau để sóng cuộn liên tục không lặp điệu, không tốn mạng, không lỗi CORS, `0` lần tính lại layout); nâng cấp Video Mode với sóng nghịch pha giữ thuần sắc từng vùng trái/phải và lọc 14% dải đen visualizer dưới đáy để ngay cả video nền tĩnh vẫn chảy sóng trong mượt; tự tạm dừng các lớp không dùng theo chế độ Song/Video, Low-FX và trợ năng (đạt 29/29 bộ test, kiểm chứng Edge Chromium `80.1%` Song / `67.3%` Video chuyển động sóng, 4/4 YTM E2E và 9/9 YouTube Desktop).

## 0.10.1 — 2026-12-04

### Fixes & Visual Polish / Sửa lỗi & Hoàn thiện giao diện YouTube Music
- **Isolated `music.youtube.com` into its own clean `content_scripts` bundle, upgraded seam-free player-aligned Music Ambient Light, and fixed all 6 live YouTube Music UI bugs** (`manifest.json`, `src/styles/youtube-music.css`, `src/ambient/ambient-controller.js`, `src/content/dom-adapter.js`, `tests/youtube-music-regressions.js`):
  - Split `manifest.json` `content_scripts` into 3 entries so `https://music.youtube.com/*` loads strictly 4 CSS (`glass-tokens.css`, `daylight-background.css`, `experience-features.css`, `youtube-music.css`) and 13 JS files — eliminating Desktop YouTube `.ytp-*`, `#guide`, `chip-surface.css`, `glass-optics.*`, `glass-refraction.*`, and `vendor/ambient/*` leaks while keeping `www.youtube.com/*` 100% isolated.
  - Upgraded Video Mode ambient canvas to `128×72` (via `24×14`) with a radially feathered offscreen mask (`ensureMusicHaloMask`) aligning Layer 2 halo cleanly around the player box (zero vertical seam), added `ytmusic-av-toggle[playback-mode="OMV_PREFERRED"]` detection, improved chromatic Single Frame Bus sampling over dark visualizer bars, and balanced contrast behind white text.
  - Fixed all 6 reported YouTube Music UI issues: compact filter chips (styled strictly on inner `a.ytmusic-chip-cloud-chip-renderer`), collapsed mini-guide bottom-centered active pill without slicing `"Trang chủ"` or orange border box, true translucent Liquid Glass `ytmusic-player-bar` via transparent `--ytmusic-player-bar-background` / `#player-bar-background` overrides, unified single-capsule `ytmusic-av-toggle` (`Bài hát | Video`) with zero overlapping ovals, clean frosted `ytmusic-player-queue-item[selected]` with straight 3px `::before` bar (zero muddy brown tint or curved corner bracket), and transparent `ytmusic-player`/`#song-video`/`#player`/`#movie_player` shell with `#browse-page` hidden behind Now Playing (verified 29/29 automated suites, 4/4 isolated YTM E2E + PNG visual review, and 9/9 Desktop Watch regression scenarios).
- **Tách riêng gói `content_scripts` cho YouTube Music, nâng cấp Ambient Light bám viền khung phát không đường cắt và sửa triệt để 6 lỗi giao diện thực tế**: Cô lập `music.youtube.com` chỉ nạp 4 tệp CSS và 13 script tinh gọn (chặn hoàn toàn rò rỉ `.ytp-*`/quang học từ YouTube Desktop), nâng cấp Video Ambient Light 2 lớp `128×72` với mặt nạ mờ xuyên tâm bám viền trình phát không vết cắt và lọc thanh đen visualizer khi lấy màu; sửa gọn toàn bộ 6 lỗi thực tế gồm chip lọc kéo cao ~80px, vạch dọc đè chữ `"Trang chủ"` trên mini-guide thu gọn, thanh phát đáy đục `#212121`, nút `Bài hát | Video` chồng viền/oval, hàng chờ phát bị nền nâu đục cong góc, và dải đen thừa cạnh phải/đáy khung video (đạt 29/29 bộ test tự động, 4/4 kịch bản E2E YouTube Music kèm duyệt ảnh PNG và 9/9 kịch bản hồi quy YouTube Desktop).

## 0.10.0 — 2026-12-04

### Features / Tính năng mới
- **Full YouTube Music (`https://music.youtube.com/*`) support with Liquid Glass UI, dedicated Song/Video Ambient Light, Daylight Sky, Tint Rim, Card Halo, Immersive Cinema & Hotkeys** (`manifest.json`, `src/styles/youtube-music.css`, `src/ambient/ambient-controller.js`, `src/ambient/ambient-vendor-bridge.js`, `vendor/ambient/content-main.js`, `src/shared/settings.js`, `src/content/selector-registry.js`, `src/content/dom-adapter.js`, `src/content/navigation.js`, `src/content/daylight-background.js`, `src/background/weather-service.js`, `src/content/tint-sampler.js`, `src/content/card-halo.js`, `src/content/experience-controls.js`, `src/content/micro-interactions.js`, `src/content/bootstrap.js`, `tests/youtube-music-regressions.js`, `tests/sky-weather-regressions.js`):
  - Added full MV3 support for `https://music.youtube.com/*` while keeping `vendor/ambient/injected.js` (`MAIN` world) and the desktop Watch engine strictly isolated to `www.youtube.com`.
  - Built a dedicated YouTube Music Ambient Light engine (`#ylg-music-ambient`) featuring dual-slot GPU album-art crossfade in Song Mode (`0%` CPU idle loop, zero CORS failures) and `96×54` (via `16×16`) GPU bilinear-upscaled ambient canvas in Video Mode honoring `fpsLimit` (`1–60 FPS`), feeding Single Frame Bus (`YLG_TINT.ingestFrameColor`), and falling back gracefully to album art on DRM/CORS.
  - Styled YouTube Music's nav bar, search pill, left guide/mini-guide, bottom player bar, Song/Video toggle, steady Now Playing side panel, queue rows, chips, cards, popovers, and toasts strictly under `html[data-ylg-enabled="true"][data-ylg-site="music"]`; defaulted `auto` theme & dark atmospheric Daylight Sky palettes cleanly without `html[dark]`; enabled Daylight Sky + Live Weather on YTM browse routes (yielding immediately when Now Playing opens), artwork-reactive Glass Rim & Media Tint, Card Halo on YTM cards, Immersive Cinema on Now Playing, `Alt+A`/`Alt+S`/`Alt+D` HUD toast above the 72px player bar, and smooth scrubber backdrop release (verified 29/29 automated suites, 8/8 headless Edge YouTube Music E2E scenarios + screenshot review, and 9/9 Desktop YouTube Watch scenarios).
- **Hỗ trợ toàn diện YouTube Music (`https://music.youtube.com/*`) với giao diện Liquid Glass, engine Ambient Light riêng cho Song/Video, Nền bầu trời, Viền kính theo màu bìa, Card Halo, Rạp phim nhập vai & Phím tắt nhanh**: Mở rộng quyền và content script sang `music.youtube.com` (tách biệt hoàn toàn lõi Watch `www.youtube.com`), bổ sung engine Ambient Light `#ylg-music-ambient` hỗ trợ crossfade 2 lớp ảnh bìa mượt trên GPU ở chế độ Song (`0%` vòng lặp CPU, không lỗi CORS) và canvas song tuyến tính GPU `1–60 FPS` nối Single Frame Bus ở chế độ Video (tự lùi về ảnh bìa khi gặp DRM/CORS), khoanh vùng toàn bộ CSS trong `[data-ylg-site="music"]`, hỗ trợ Daylight Sky & thời tiết trên các trang duyệt YouTube Music (tự nhường khi mở Now Playing), đồng bộ màu viền kính từ ảnh bìa/video, Card Halo trên thẻ nhạc, Immersive Cinema, HUD Toast phím tắt nổi cao hơn thanh phát 72px và nhả blur khi kéo tua (đạt 29/29 bộ kiểm thử tự động, 8/8 kịch bản Edge Chromium YouTube Music và 9/9 kịch bản hồi quy YouTube Desktop).

## 0.9.2 — 2026-12-01

### Critical Hotfix / Bản vá khẩn cấp
- **Fixed Ambient Light disappearing on real YouTube due to `initAmbientlightPromise` deadlock & hardened SPA/video-swap lifecycle** (`vendor/ambient/content-main.js`, `src/ambient/ambient-vendor-bridge.js`, `tests/ambient-bridge-regressions.js`):
  - Fixed the `v0.9.1` synchronous-early-return bug where `initAmbientlightPromise = (async () => { try { ... return; } finally { initAmbientlightPromise = null; } })()` executed `finally` before assignment whenever `<video>` had not mounted yet, permanently stranding `initAmbientlightPromise` and preventing Ambient Light from initializing for the entire tab.
  - Wired `loadAmbientlight()` and `detectPageTransitions()` across `document`/`window` SPA events (`yt-navigate-start`, `yt-navigate-finish`, `yt-page-data-updated`, `popstate`), `YLG_NAV.onNavigation`, and a zero-storage `YLG_AMBIENT_VENDOR.registerWake()` + `visibilitychange` hook (with clean boot-listener teardown and late-`ytd-app` recovery), and restored instant `<video>` swap reattachment via a tightly scoped `{ childList: true }` observer on `videoContainerElem`/`videoPlayerElem` (9/9 offline Edge Chromium lifecycle scenarios including Theater glow pixel verification + 28/28 automated suites passing).
- **Sửa triệt để lỗi mất Ambient Light trên YouTube thực tế do khóa chết `initAmbientlightPromise` & gia cố vòng đời SPA/đổi thẻ `<video>`**: Khắc phục lỗi ở `v0.9.1` khiến `finally` chạy trước phép gán `initAmbientlightPromise` khi `<video>` chưa mount dẫn đến khóa vĩnh viễn khởi tạo trên cả tab; nối đầy đủ sự kiện điều hướng SPA trên `document`/`window`, `popstate`, `YLG_NAV.onNavigation`, hook đánh thức thuần RAM `registerWake()` + `visibilitychange` và phục hồi khi `ytd-app` mount trễ; đồng thời khôi phục bám lại `<video>` bị thay thế bằng observer khoanh vùng hẹp ngay trên player container (đạt 9/9 kịch bản Edge Chromium kể cả kiểm tra pixel chế độ Rạp chiếu phim và 28/28 bộ kiểm thử).

## 0.9.1 — 2026-12-01

### Features, Bug Fixes & Hardware-Limit Hardening / Tính năng, Sửa lỗi & Tối ưu giới hạn phần cứng
- **Unlocked Ambient Light FPS Limit to `1–60 FPS` & fixed 8 unified-engine bugs** (`src/shared/settings.js`, `src/popup/popup.html`, `src/ambient/ambient-vendor-bridge.js`, `src/ambient/ambient-controller.js`, `src/content/tint-sampler.js`, `vendor/ambient/content-main.js`):
  - Expanded `fpsLimit` from `1–30` to `1–60 FPS` across Watch, Shorts, Popup slider, and `High` quality tier (`60 FPS`; defaults remain `Auto / 16 FPS / energySaver: true`).
  - Fixed `onNextLimitedFrame()` VSync-jitter half-rate drops at `60 FPS` (phase-locked tolerance `<= 2.5 ms` + clean lag re-anchoring), fixed off-screen `videoIsHidden` `setTimeout` passing FPS instead of milliseconds, guarded `tryInitAmbientlight()` against concurrent double initialization, eliminated the last `chrome.storage.local` calls in `ProjectorWebGL` (`majorPerformanceCaveatDetected`), preserved `25%` software-GPU resolution protection on non-`high` tiers, upgraded `handleWebGLCrash()` to live-downgrade to `Projector2d` after `3×` context loss, fixed `webglcontextlost`/`webglcontextrestored` listener cleanup, short-circuited `scheduleBarSizeDetection()` before `querySelector` while running, cleared stale `nextFrameTime` on live FPS/energy changes, and hardened Single Frame Bus (`EXTERNAL_TTL = 5500ms`, zero-readback priority when `BarDetection` is active, empty-canvas safety).
- **Mở thanh FPS Limit lên `1–60 FPS` & vá 8 lỗi lõi Ambient Light hợp nhất**: Mở trần `fpsLimit` lên `60 FPS` (Watch, Shorts, Popup và mức `High`), sửa lỗi rơi một nửa khung hình ở 60 FPS do rung lệch VSync, sửa lỗi `setTimeout` sai đơn vị khi video cuộn khuất màn hình, khóa race khởi tạo trùng `tryInitAmbientlight()`, xóa nốt lệnh `chrome.storage.local` trong `ProjectorWebGL`, tự hạ cấp nóng sang `Projector2d` khi crash WebGL 3 lần (chạy tiếp `60.2 FPS`), sửa tên sự kiện `webglcontextlost`, gỡ `querySelector` 60 lần/giây trong `scheduleBarSizeDetection()`, xóa `nextFrameTime` ngay khi đổi FPS và củng cố Single Frame Bus; đã stress-test qua 16 kịch bản phần cứng (60 FPS Ultra, bóp CPU 4×/6×/10×, SwiftShader, tắt WebGL, crash WebGL 3 lần).

## 0.9.0 — 2026-12-01

### Architecture & System-Level Performance / Kiến trúc & Tối ưu cấp hệ thống
- **Unified Ambient Light core, zero-storage RAM bridge, slim CSS, and Single Frame Bus** (`vendor/ambient/content.css`, `vendor/ambient/content-main.js`, `src/ambient/ambient-vendor-bridge.js`, `src/content/tint-sampler.js`, `manifest.json`, deleted `vendor/ambient/content.js`):
  - Replaced bloated `vendor/ambient/content.css` (`244.3 KB` / `531` rules) with a scoped `10.7 KB` (`49`-rule) core stylesheet (`-95.6%` bytes / `-90.8%` rules), deleted dead `vendor/ambient/content.js` (`39.7 KB`), and stripped the hidden upstream settings menu (`74.1 KB`), FPS overlay (`46.9 KB`), and conflicting theme/live-chat observers (`9.9 KB`) from `vendor/ambient/content-main.js` (`449.4 KB` → `326.0 KB`, `10` → `5` `MutationObserver` instances) while keeping WebGL/2D projectors, HDR `VideoFrame`, `BarDetection`, procedural noise, and Chromium workarounds intact (`vendor/ambient/` `-52.8%`, release ZIP `353,816` → `300,456` bytes / `-15.1%`).
  - Converted `src/ambient/ambient-vendor-bridge.js` to pure in-memory sync (**0 `chrome.storage` reads/writes/removes**), removed the `document`-wide subtree `MutationObserver` in `detectDetachedVideo()` and idle Home/Search `ytd-app` observer in `loadAmbientlight()`, and cut offline Edge Watch-page 80-cycle `LayoutDuration` by `-82.4%` (`41.03 ms` → `7.23 ms`), `RecalcStyleDuration` by `-13.7%` (`65.78 ms` → `56.79 ms`), and `TaskDuration` by `-39.4%` (`108.86 ms` → `65.96 ms`).
  - Added a **Single Frame Bus** computing interior `frameColor` off-main-thread inside `BarDetection`'s `workerCode$1` (plus throttled `projectorBuffer` fallback in `drawAmbientlight()`) and feeding `YLG_TINT.ingestFrameColor()` / `ingestCanvasIfNeeded()`, cancelling `tint-sampler.js`'s duplicate `requestVideoFrameCallback` and `createImageBitmap(video)` reads while Ambient is active.
- **Hợp nhất lõi Ambient Light cấp hệ thống, cầu nối thuần RAM 0 storage, tinh gọn CSS & Single Frame Bus**: Rút gọn `vendor/ambient/content.css` từ `244.3 KB` (`531` rules) xuống `10.7 KB` (`49` rules, `-95.6%`), xóa tệp chết `vendor/ambient/content.js` (`39.7 KB`), loại bỏ menu ẩn/lớp phủ FPS/observer theme xung đột trong `vendor/ambient/content-main.js` (`449.4 KB` → `326.0 KB`, giảm `MutationObserver` `10` → `5`, gói ZIP giảm từ `353,816` xuống `300,456` bytes / `-15.1%`), chuyển cầu nối sang thuần RAM (**0 lượt đọc/ghi `chrome.storage`**), và nối **Single Frame Bus** tính `frameColor` ngay trong worker `BarDetection` để cấp trực tiếp cho `tint-sampler.js` mà không đọc trùng khung hình video (giảm `LayoutDuration` `-82.4%`, `RecalcStyleDuration` `-13.7%`, `TaskDuration` `-39.4%` trên Edge Chromium ngoại tuyến).

## 0.8.9 — 2026-11-30

### Fixes & Interaction Performance / Sửa lỗi & Hiệu năng tương tác
- **Restored Ambient Light reliability across background tab switches, extension reloads, and Normal ↔ Theater transitions** (`vendor/ambient/content-main.js`, `src/content/bootstrap.js`, `src/ambient/ambient-vendor-bridge.js`, `tests/visual-v080-regressions.js`): Fixed `handleDocumentVisibilityChange()` to always sync `this.isPageHidden` before early-returning when suspended, updated `this.start()` to clear stale visibility timers and reset `isPageHidden`/`isAmbientlightHiddenOnWatchPage` when visible, restored `await this.updateView()` inside `playerContainersObserver` (fixing a `v0.8.3` `VIEW_DETACHED` regression), routed foreground tab resume through `setBackgroundSuspended(false, { settings })` with zero `chrome.storage` I/O (surviving invalidated extension contexts on open tabs), and chained `updateView()` → `updateSizes()` → `start()` in `syncGeometry()`.
- **Eliminated hover stutter on the bottom-right edge of the Watch video info panel (`ytd-watch-metadata`)** (`src/content/panel-hover.js`, `src/styles/interaction-performance.css`, `src/styles/youtube.css`, `tests/panel-hover-regressions.js`): Added cached scaled overhang hit-testing (`overhangBoxes`) and smooth `leaving`-edge reclaim so steady cursor motion in the scaled bottom-right overhang drops `getBoundingClientRect()` from `40` → `1` (`-97.5%`), `querySelector()` from `40` → `0` (`-100%`), `LayoutCount`/`RecalcCount` to `0/0`, and fixes right-edge bounce (`reentryActive: false → true`) in offline Edge Chromium, while stripping remaining ambient `drop-shadow` filters on bottom metadata cards (`#description`, `ytd-rich-metadata-renderer > *`, `ytd-expandable-metadata-renderer`, `ytd-info-panel-container-renderer`) and disabling `#description > yt-interaction` hover ripples.
- **Updated fresh-install default settings** (`default-settings.json`, `src/shared/settings.js`, `src/popup/popup.html`, `README.md`, `README-VI.md`): Applied the new default profile (`theme: "dark"`, `accent: "#f59e0b"`, `blur: 5`, `opacity: 18%`, `highlight: 0.72`, `floatingPlayerFrame: true`, `optics: 0.7 / 216 / 13`, `ambientLight: brightness 1.5 / spread 162 / saturation 1.1 / vibrance 1.05 / flickerReduction 35 / fpsLimit 16 / energySaver true`, `daylightBackground: scene "auto" / liveWeather true / Hà Nội, Việt Nam`).
- **Khôi phục Ambient Light ổn định khi chuyển tab / tải lại tiện ích / chuyển Theater mode, xóa giật khi hover góc dưới phải panel thông tin video & cập nhật bộ cài đặt mặc định mới**: Sửa triệt để lỗi kẹt `isPageHidden`/`isAmbientlightHiddenOnWatchPage` sau khi ẩn tab, khôi phục `updateView()` trong `playerContainersObserver`, đánh thức trực tiếp engine Ambient Light khi quay lại tab không cần ghi `chrome.storage`; thêm cache vùng vượt biên `overhangBoxes`, thu hồi mượt cạnh phải đang thu nhỏ (`leaving`), gỡ `drop-shadow` còn sót và tắt ripple `#description > yt-interaction` ở nửa dưới `ytd-watch-metadata` (giảm `getBoundingClientRect` `40 → 1`, `querySelector` `40 → 0`, `LayoutCount/RecalcCount = 0/0`); đồng thời áp dụng bộ cài đặt mặc định mới (`theme: "dark"`, `#f59e0b`, `blur: 5`, `opacity: 18%`, `highlight: 0.72`, `floatingPlayerFrame: true`, quang học `0.7 / 216 / 13`, Ambient Light `1.5 / 162 / energySaver true` và nền trời `auto` tại `Hà Nội, Việt Nam`).

## 0.8.8 — 2026-11-30

### Performance & Player Controls / Hiệu năng & Điều khiển trình phát
- **Eliminated Watch player volume hover lag via zero-layout GPU compositor lockstep** (`src/styles/micro-interactions.css`, `src/styles/interaction-performance.css`, `src/styles/player-surface.css`, `src/styles/liquid-components.css`, `src/content/micro-interactions.js`, `tests/micro-interactions-regressions.js`, `tests/chrome-surface-regressions.js`): Disabled per-frame main-thread `width`/`margin` CSS transitions on `.ytp-volume-panel`, added a pre-promoted `@layer ylg-states` `.ytp-volume-area::before` GPU `scaleX` capsule proxy running ColorOS `linear()` `@keyframes` in lockstep with composited `.ytp-volume-slider` and sibling (`translateX`) WAAPI animations (with seamless mid-flight reversal and RTL support), suppressed YouTube's duplicate `.ytp-volume-area::after` pill and `.ytp-volume-icon svg` hover lift, isolated control-bar reflows via `contain: layout style`, replaced `:has()` volume drag targeting with `[data-ylg-volume-dragging="1"]`, and coordinated backdrop filters through `.ytp-left-controls[data-ylg-volume-anim="1"]` (`LayoutDuration` `-93.4%`, `Paint` `-94.7%`, `Layerize` `-94.2%`, total main-thread `TaskDuration` `-80.5%` / `5.1×` lower CPU across 12 hover cycles in offline Edge Chromium).
- **Khắc phục triệt để giật lag khi hover nút Volume trên trình phát bằng hoạt ảnh thuần GPU Compositor**: Tắt transition `width`/`margin` gây reflow mỗi frame trên `.ytp-volume-panel`, thay bằng lớp kính `::before` chạy `@keyframes` `scaleX()` đồng pha trên GPU với thanh trượt volume và đồng hồ/nút chương trượt `translateX()` theo lò xo `linear()` êm kiểu ColorOS (hỗ trợ đảo chiều giữa chừng mượt và RTL), tắt lớp `.ytp-volume-area::after` trùng lặp cùng hiệu ứng nhấc icon SVG volume, cô lập reflow bằng `contain: layout style`, thay `:has(...)` kéo volume bằng `[data-ylg-volume-dragging="1"]`, và giữ kính mượt qua `[data-ylg-volume-anim="1"]` (giảm `93.4%` `LayoutDuration`, `94.7%` `Paint`, `94.2%` `Layerize`, và `80.5%` tổng CPU main thread trong bài đo 12 chu kỳ trên Edge Chromium cục bộ).

## 0.8.7 — 2026-11-30

### Motion, Sync & Performance / Chuyển động, Đồng bộ & Hiệu năng
- **Unified ColorOS-style smooth spring motion across Main Web, Watch Panels, Player Controls, and Popup** (`src/glass/glass-tokens.css`, `src/glass/glass-motion.css`, `src/glass/glass-optics.css`, `src/glass/glass-material.css`, `src/glass/glass-lighting.css`, `src/styles/micro-interactions.css`, `src/styles/player-surface.css`, `src/styles/hover-refinement.css`, `src/styles/interface-refinement.css`, `src/styles/interaction-performance.css`, `src/styles/experience-features.css`, `src/styles/youtube.css`, `src/content/micro-interactions.js`, `src/content/description-motion.js`, `src/popup/popup.css`): Added critically-damped `linear()` spring tokens (`--ylg-spring-press`, `--ylg-spring-snappy`, `--ylg-spring-smooth`, `--ylg-spring-exit`), synchronized asymmetric tactile press (`90ms`, `scale: 0.96`) → smooth spring release (`330ms`) across player buttons, chapter pill, web chips, voice button, guide items, watch actions, and popup buttons, replaced non-interruptible player icon `ylg-icon-hop` keyframes with interruptible `translate: 0 -2px` spring transitions, and removed `box-shadow` / Shorts `height` repaint/layout transitions.
- **Eliminated `ytd-page-manager:has()` invalidation storm and Watch hover/resize overhead** (`src/ambient/ambient.css`, `src/ambient/ambient-controller.js`, `src/content/panel-hover.js`, `src/styles/experience-features.css`, `tests/chrome-surface-regressions.js`, `tests/panel-hover-regressions.js`, `tests/ambient-and-experience-regressions.js`): Replaced `ytd-page-manager:has(ytd-shorts > #ylg-shorts-glow)` (835 invalidations per hover pass on Watch) with a root `data-ylg-shorts-glow="1"` attribute, removed redundant `ytd-app[is-watch-page]:has(...)`, scoped `panel-hover.js` `transitionend`/`syncExpanded`/`onResize` work, cutting Watch panel `RecalcStyleDuration` by `-52.9%`, player sweep by `-41.7%` (`p99` `-50.4%`), and description expand/collapse by `-70.3%` (`3` → `0` LongTasks) in muted headless Edge.
- **Đồng bộ hệ chuyển động lò xo mượt kiểu ColorOS giữa web chính, player & popup + tối ưu hiệu năng**: Thay 9 đường `cubic-bezier` rời rạc bằng 4 token lò xo `linear()` êm gần như không nảy, đồng bộ nhấn nhanh `90ms` / nhả êm `330ms` cho nút player, nút chương, chips, Guide, nút tác vụ và popup, chuyển icon hover player sang `translate` ngắt giữa chừng mượt, gỡ bỏ transition `box-shadow` và `height` trên Shorts, đồng thời thay `ytd-page-manager:has(...)` bằng `data-ylg-shorts-glow="1"` và tối ưu `panel-hover.js` (giảm `52.9%` `RecalcStyleDuration` ở panel Watch, `-41.7%` ở player và `-70.3%` cùng `0` LongTasks khi mở/đóng mô tả).

## 0.8.6 — 2026-11-29

### Fixes / Sửa lỗi
- **Unified Watch player chapter button (`.ytp-chapter-title`) with Liquid Glass capsules and removed the `32×32` inner hover ring** (`src/styles/player-surface.css`, `src/styles/liquid-components.css`, `src/styles/interaction-performance.css`, `tests/chrome-surface-regressions.js`): Suppressed `.ytp-chapter-title::before` (`32×32px` circular `#ylg-lens-hover`) and native `ytp-delhi-modern` `.ytp-chapter-title::after` wash so no circle appears centered over `"Trong video này"` / chapter titles, and included `.ytp-chapter-title` (nested inside `.ytp-chapter-container`) in the shared Liquid Glass capsule fill, specular rim, chromatic fringe, blur, hover/focus tint lift, crisp white / Pale `#111827` text legibility, Clear mode, Low-FX, autohide/transition, and a11y fallbacks without altering hidden chapter containers.
- **Đồng bộ nút chương video trên trình phát (`.ytp-chapter-title`) với kính lỏng Liquid Glass và xóa vòng tròn hover `32×32` ở giữa chữ** (`src/styles/player-surface.css`, `src/styles/liquid-components.css`, `src/styles/interaction-performance.css`, `tests/chrome-surface-regressions.js`): Tắt lớp `::before` tròn `32×32px` và `::after` mặc định của YouTube trên `.ytp-chapter-title` để hết vòng tròn đè giữa chữ `"Trong video này"`, đồng thời áp dụng đầy đủ vật liệu capsule kính lỏng thống nhất, viền phản sáng, sáng đều khi rê chuột, chữ trắng/mực tối Pale `#111827`, chế độ Clear `0%`, Low-FX và quy tắc a11y mà vẫn giữ ẩn container chương khi video không có chương.

## 0.8.5 — 2026-11-26

### Features & Visual Polish / Tính năng & Giao diện
- **Replaced `"night"` sky scene with dark Deep Space (`Đêm vũ trụ`) and set it as default (`src/content/sky-renderer.js`, `src/styles/daylight-background.css`, `src/shared/settings.js`, `default-settings.json`, `src/popup/popup.html`, `_locales/*/messages.json`)**: Added a dedicated `deepSpace` shader mode (deep `#03050a` → `#080d18` cosmos backdrop, zero cloud haze, fine distant stars, muted indigo-violet dusty galactic band, no bright moon), removed the `mix-blend-mode: screen` bright blue wash on `[data-scene="night"]` and `[data-scene="aurora"]`, switched `DEFAULT_SETTINGS.daylightBackground.scene` to `"night"` with a one-time `SCHEMA_VERSION = 9` migration for untouched pre-0.8.5 installs, and relabeled `sceneNight` to **Deep Space** / **Đêm vũ trụ**.
- **Đổi nền Trang chủ mặc định sang Đêm vũ trụ trầm (`Deep Space`)**: Nâng cấp cảnh `"night"` thành nền đen vũ trụ sâu (`#03050a` → `#080d18`), bỏ vầng trăng/mây sáng và xóa lớp phủ `mix-blend-mode: screen` gây chói, thêm rãnh bụi ngân hà tím–chàm dịu cùng sao xa mịn, đặt `"night"` làm cảnh mặc định kèm nâng `SCHEMA_VERSION = 9` tự chuyển tiếp một lần từ mặc định cũ, và đổi nhãn nút trong Popup sang **Đêm vũ trụ** (`vi`) / **Deep Space** (`en`).

## 0.8.4 — 2026-11-26

### Fixes / Sửa lỗi
- **Removed `1px` border/rim around rounded Watch video frames in Theater & Normal modes** (`src/styles/youtube.css`, `tests/visual-v080-regressions.js`): Removed the `0 0 0 1px` rim `box-shadow` rules applied by `floatingPlayerFrame` (`data-ylg-player-frame="true"`) across `#ytd-player` and `video.html5-main-video`, added an explicit `border: none !important; box-shadow: none !important` guard across non-fullscreen Watch player/video containers so Theater mode renders completely borderless rounded corners just like Normal mode (`12px` default, `18px` with Floating Video Frame), and synced `.ambientlight__video-shadow` `border-radius` directly with `--ylg-watch-video-radius` on `html`.
- **Xóa viền `1px` quanh khung video bo góc ở Theater & Normal mode** (`src/styles/youtube.css`, `tests/visual-v080-regressions.js`): Gỡ bỏ quy tắc `box-shadow` tạo viền mảnh `1px` của `floatingPlayerFrame` trên `#ytd-player` và `video.html5-main-video`, khóa cứng `border: none !important; box-shadow: none !important` cho các vùng chứa trình phát/video ngoài Fullscreen để Theater mode bo góc sạch không viền giống hệt Normal mode (`12px` mặc định, `18px` khi bật khung kính nổi), đồng thời đồng bộ trực tiếp `border-radius` của `.ambientlight__video-shadow` theo `--ylg-watch-video-radius` trên `html`.

## 0.8.3 — 2026-11-26

### Fixes & Polish / Sửa lỗi & Hoàn thiện
- **Eliminated Normal ↔ Theater switch glitch & lag** (`src/content/player-motion.js`, `vendor/ambient/content-main.js`, `src/ambient/ambient-vendor-bridge.js`, `src/content/navigation.js`, `src/content/dom-adapter.js`, `src/ambient/ambient-controller.js`, `src/content/experience-controls.js`): Replaced the non-uniform 460ms player FLIP scale & sidebar `position: fixed` hijack with lightweight post-toggle `syncGeometry()` / `refreshPlayer()` sync, updated `playerContainersObserver` to run `updateSizes()` immediately on container move so `.ambientlight__video-shadow` stays aligned with the video rect, skipped redundant `reconcile()` storage IPC on `normal` ↔ `theater`, and filtered `"player-state"` mutations away from full-DOM `dom-adapter` rescans (`p95` `56.8ms` → `8.3ms`, `0` long tasks in headless Edge).
- **Synced Theater mode rounded video corners** (`src/styles/youtube.css`, `src/popup/popup.html`, `_locales/*/messages.json`): Applied `12px` default rounded corners in Theater mode across Theater player/video containers and `18px` in both Normal and Theater modes when `floatingPlayerFrame` is enabled (never rounding Fullscreen).
- **Sửa lỗi lệch khung & giật lag khi chuyển Normal ↔ Theater + đồng bộ bo góc Theater mode**: Bỏ FLIP transform gây lệch `.ambientlight__video-shadow` và bỏ ép layout `#secondary` trong `player-motion.js`, đồng bộ `updateSizes()`/`syncGeometry()` tức thì không đọc/ghi storage thừa và không quét lại DOM toàn trang, đồng thời bo góc Theater mode `12px` mặc định (`18px` khi bật khung kính nổi) giống hệt Normal mode.

## 0.8.2 — 2026-11-24

### Fixes / Sửa lỗi
- **Removed Top bar hover zoom regression** (`src/glass/glass-optics.css`, `src/styles/chrome-surface.css`, `tests/chrome-surface-regressions.js`): Removed the `.ylg-glass:not([data-ylg-level="panel"]):hover` / `:focus-within` zoom selectors introduced in `0.8.1` whose specificity overrode the `ytd-masthead` non-scale guard, restricted hover-scale magnification strictly to `[data-ylg-level="panel"]`, and locked `#frosted-glass`, `ytd-masthead`, `#masthead`, and `#masthead-container .ylg-glass` to `transform: none !important` on hover and focus.
- **Xóa hiệu ứng phóng to thanh Top bar khi hover** (`src/glass/glass-optics.css`, `src/styles/chrome-surface.css`, `tests/chrome-surface-regressions.js`): Gỡ bỏ selector `.ylg-glass:not([data-ylg-level="panel"]):hover` / `:focus-within` từ bản `0.8.1` (đã vô tình đè lên guard của `ytd-masthead`), giới hạn hiệu ứng phóng to khi hover chỉ áp dụng cho `[data-ylg-level="panel"]`, và khóa cố định `transform: none !important` cho thanh Top bar khi rê chuột hoặc focus tìm kiếm.

## 0.8.1 — 2026-11-24

### Performance & Interaction / Hiệu năng & Tương tác
- Eliminated Watch-page hover stutter when moving across the lower half of `ytd-watch-metadata` (`#description`) and rapidly crossing between `ytd-comments` and `ytd-watch-metadata`:
  - Replaced heavy global/deep `:has(...)` selectors across `chrome-surface.css`, `opacity-ceiling.css`, `liquid-components.css`, `daylight-integration.css`, `glass-optics.css`, `hover-refinement.css`, and `description-motion.css` with targeted state attributes (`data-ylg-frosted-glass`, `data-ylg-fullscreen`, `data-ylg-desc-expanded`) and class selectors so YouTube's `#description` hover DOM mutations no longer trigger whole-page style invalidations (`UpdateLayoutTree` dropped from `159.5ms` / `444–492` elements to `21.12ms` / `1–50` elements).
  - Disabled full-panel `#ylg-optics-aberration` SVG filters, replaced lower-38% `mask-image` compositing passes with alpha-faded gradients, neutralized vendor ambient `drop-shadow` filters on Watch metadata/description/comments, and added `contain: layout style` isolation.
  - Upgraded `panel-hover.js` with dirty-flagged bounding-box caching, steady-state zero-rAF fast path, scaled overhang hover continuity without `data-ylg-panel-side` root attribute churn, and controller-aware `:hover` scoping in `glass-optics.css`.
- Khắc phục triệt để tình trạng khựng/lag khi rê chuột ở nửa dưới khung mô tả video (`ytd-watch-metadata`) và khi di chuột liên tục qua lại giữa phần bình luận (`ytd-comments`) và mô tả video:
  - Thay thế các selector `:has(...)` phạm vi rộng gây bão tính toán lại style (`chrome-surface.css`, `opacity-ceiling.css`, `liquid-components.css`, `daylight-integration.css`, `glass-optics.css`, `hover-refinement.css`, `description-motion.css`) bằng attribute trạng thái nhẹ (`data-ylg-frosted-glass`, `data-ylg-fullscreen`, `data-ylg-desc-expanded`) và selector class trực tiếp.
  - Tắt bộ lọc SVG `#ylg-optics-aberration` trên panel lớn, thay `mask-image` 38% đáy panel bằng gradient chuyển alpha, loại bỏ `drop-shadow` tốn GPU của vendor ambient trên vùng mô tả/bình luận và cô lập layout/style bằng `contain: layout style`.
  - Nâng cấp `panel-hover.js` với cache tọa độ theo cờ bẩn, bỏ attribute thừa `data-ylg-panel-side` trên `<html>`, giữ liên tục hover ở vùng rìa phóng to và tách rule `:hover` trùng lặp khi controller đang bật.

## 0.8.0 — 2026-11-23

- **V1 — Browse-Wide Sky, Aurora Scene & Shooting Stars** (`src/content/daylight-background.js`, `src/content/sky-renderer.js`, `src/styles/daylight-background.css`, `src/styles/daylight-integration.css`, `src/popup/*`, `_locales/*/messages.json`): Expanded procedural sky mounting across `/feed/*`, `/playlist`, `/gaming`, `/podcasts`, and `/courses`, added an `aurora` sky scene (WebGL aurora shader + CSS gradient ribbons) and procedural `shootingStars` at night.
- **V1 — Mở rộng Bầu trời sang toàn trang duyệt + Cực quang & Sao băng** (`src/content/daylight-background.js`, `src/content/sky-renderer.js`, `src/styles/daylight-background.css`, `src/styles/daylight-integration.css`, `src/popup/*`, `_locales/*/messages.json`): Hiển thị nền trời trên `/feed/*`, `/playlist`, `/gaming`, `/podcasts`, `/courses`, bổ sung cảnh `aurora` và sao băng ban đêm thuần WebGL/CSS.
- **V2 — Thumbnail Hover Ambient Halo** (`src/content/card-halo.js`, `src/styles/experience-features.css`, `src/content/bootstrap.js`, `manifest.json`): Added `cardHalo` (default `true`) reusing a single radial-feathered `<div id="ylg-card-halo">` behind hovered video cards using cached thumbnail URLs with zero canvas readback or extra network fetches.
- **V2 — Quầng sáng màu theo Thumbnail khi rê chuột** (`src/content/card-halo.js`, `src/styles/experience-features.css`, `src/content/bootstrap.js`, `manifest.json`): Tái sử dụng 1 lớp `<div id="ylg-card-halo">` phủ mặt nạ radial tỏa dịu phía sau thẻ video đang rê chuột, không đọc pixel canvas hay tải lại ảnh.
- **V3 — Unified Glass Sync & Optional Floating Video Frame** (`src/shared/settings.js`, `src/styles/youtube.css`, `src/popup/*`): Added `WATCH_RIM_SELECTOR` & Liquid Glass rules for Miniplayer (`ytd-miniplayer`), expanded Watch Engagement Panels (Chapters/Transcript), Live Chat shell, Shorts Progress Bar (`--ylg-accent` + ambient rim gradient), and opt-in `floatingPlayerFrame` (`18px` rounded frame in Normal Watch mode only).
- **V3 — Hoàn thiện đồng bộ kính & Bo góc khung video tùy chọn** (`src/shared/settings.js`, `src/styles/youtube.css`, `src/popup/*`): Mở rộng viền sáng kính và chất liệu cho Miniplayer, bảng Chapters/Transcript, khung Live Chat, thanh tiến trình Shorts và thêm công tắc bo góc `18px` ở chế độ Xem thường.
- **Zero-Effect Background Tab Suspension (Audio-Only Listening)** (`src/content/bootstrap.js`, `src/ambient/ambient-vendor-bridge.js`, `vendor/ambient/content-main.js`, `src/styles/interaction-performance.css`): Suspends all visual engines, canvases, SVG filters, observers, timers, and `backdrop-filter`/animation passes per-tab (`data-ylg-bg-suspended="1"`) whenever `document.hidden` is true without touching shared `chrome.storage` or pausing video/audio, restoring seamlessly when returning to the tab.
- **Tự động tắt toàn bộ hiệu ứng khi chạy nền ở tab khác (chỉ nghe nhạc)** (`src/content/bootstrap.js`, `src/ambient/ambient-vendor-bridge.js`, `vendor/ambient/content-main.js`, `src/styles/interaction-performance.css`): Gỡ bỏ tạm thời toàn bộ bộ lọc SVG, canvas Ambient/Sky/Halo, observer và tắt `backdrop-filter`/animation riêng trên tab ẩn mà vẫn giữ phát nhạc/video liên tục, khôi phục tức thì khi quay lại tab.
- **CWS Listing Shortcut Fix** (`docs/store/CHROME-WEB-STORE-LISTING.md`): Corrected quick shortcuts to `Alt+A / Alt+S / Alt+D` and updated archive references to `Better-visual-Youtube-0.8.0.zip`.
- **Sửa phím tắt trong mô tả Chrome Web Store** (`docs/store/CHROME-WEB-STORE-LISTING.md`): Đồng bộ lại phím tắt chính xác `Alt+A / Alt+S / Alt+D` và tên gói `Better-visual-Youtube-0.8.0.zip`.

## 0.7.3 — 2026-11-22

- Fixed Watch & Shorts playback lag and restored the Liquid Glass progress-bar scrubber pill across hover and active drag (`src/styles/interaction-performance.css`, `src/styles/liquid-components.css`, `vendor/ambient/content-main.js`, `src/ambient/ambient-controller.js`, `src/content/tint-sampler.js`):
  - Excluded `.ytp-scrubber-button` from `[data-ylg-scrubbing="1"]` `backdrop-filter: none`, anchored `.ytp-scrubber-button` with `position: relative`, added `.html5-video-player:is(.ytp-progress-bar-hover, .ytp-drag)` compatibility for `ytp-delhi-modern`, and tuned scrubber pill specular contrast so the `44×28` clear `#ylg-lens-seek` pill stays visible during both hover and drag.
  - Downscaled Watch `BarDetection` to `128×128`, enabled off-thread `createImageBitmap` on `FallbackWorker`, switched both Watch and Shorts detectors to single-pass-by-default scanning, bounded warmup (`warmupRuns < 3`), relaxed steady-state scan intervals (`900/1500/2500/4000ms` Watch; `700/2500/4000ms` Shorts + `1000ms` fast-path `pollTimer`), paused bar/tint scans while scrubbing/hovering, fixed `resetVideoParentElemStyle()` width cleanup, and widened `tint-sampler.js` async interval to `1500ms`.
- Sửa triệt để lỗi giật lag trên Watch & Shorts và khôi phục nút trượt kính lỏng Liquid Glass trên thanh tiến trình khi rê chuột lẫn kéo tua (`src/styles/interaction-performance.css`, `src/styles/liquid-components.css`, `vendor/ambient/content-main.js`, `src/ambient/ambient-controller.js`, `src/content/tint-sampler.js`):
  - Giữ `#ylg-lens-seek` trên `.ytp-scrubber-button::after` khi đang kéo tua (`data-ylg-scrubbing="1"`), thêm `position: relative` + selector `.html5-video-player:is(.ytp-progress-bar-hover, .ytp-drag)` cho giao diện `ytp-delhi-modern` và tăng độ nổi viền sáng để viên kính `44×28` luôn sắc nét khi rê chuột lẫn kéo tua.
  - Hạ `BarDetection` trên Watch xuống `128×128`, bật `createImageBitmap` bất đồng bộ trên `FallbackWorker`, tối ưu quét 1-pass mặc định cho cả Watch và Shorts, giới hạn warmup (`warmupRuns < 3`), nới chu kỳ quét ổn định (`900/1500/2500/4000ms` ở Watch; `700/2500/4000ms` + `pollTimer` `1000ms` có fast-path ở Shorts), tạm ngưng quét khi đang tua/rê chuột, sửa reset `width` ở `resetVideoParentElemStyle()` và nâng nhịp lấy màu nền bất đồng bộ `tint-sampler.js` lên `1500ms`.

## 0.7.2 — 2026-11-22

- Renamed the extension display identity to **Better Visual for YouTube** (`manifest.json`, `_locales/*/messages.json`, `popup.html`, `service-worker.js`, `docs/index.html`, `docs/uninstall/`), removed the inherited upstream Google Form link in `vendor/ambient/content-main.js` (`getFeedbackFormLink`), and added the Chrome Web Store submission guide (`docs/store/CHROME-WEB-STORE-LISTING.md`).
- Đổi tên hiển thị tiện ích sang **Better Visual for YouTube** (`manifest.json`, `_locales/*/messages.json`, `popup.html`, `service-worker.js`, `docs/index.html`, `docs/uninstall/`), gỡ liên kết Google Form thừa từ upstream trong `vendor/ambient/content-main.js` (`getFeedbackFormLink`), và bổ sung bộ tài liệu điền mẫu Chrome Web Store (`docs/store/CHROME-WEB-STORE-LISTING.md`).
- Synchronized Privacy Policies (`docs/PRIVACY-EN.md`, `docs/PRIVACY-VI.md`) with `chrome.storage.local` + best-effort `chrome.storage.sync` behavior and added the standalone strict-CSP GitHub Pages Privacy Policy page at `docs/privacy/index.html` (`https://moments2505.github.io/better-visual-youtube/privacy/`).
- Đồng bộ Chính sách quyền riêng tư (`docs/PRIVACY-EN.md`, `docs/PRIVACY-VI.md`) theo đúng hành vi lưu `chrome.storage.local` + sao lưu `chrome.storage.sync` và xuất bản trang Privacy tĩnh song ngữ CSP chặt chẽ tại `docs/privacy/index.html` (`https://moments2505.github.io/better-visual-youtube/privacy/`).
- Updated `DEFAULT_SETTINGS` and `default-settings.json` to match the curated personal Edge preset (crystal-low opacity `8%`, `blur: 8`, `accent: #2dd4bf`, `optics.lensPx: 213`, Ambient Auto + Shorts glow + auto black-bar crop, `daylightBackground`, `immersiveCinema`, `zenWatch`, `respectReducedMotion: false`) while keeping `liveWeather: false` and `London, United Kingdom` as the safe Chrome Web Store default; updated corresponding test expectations across `tests/`.
- Cập nhật `DEFAULT_SETTINGS` và `default-settings.json` theo đúng cấu hình tinh chỉnh từ Edge cá nhân (`opacity` `8%`, `blur: 8`, `accent: #2dd4bf`, `optics.lensPx: 213`, Ambient Auto + Shorts + tự cắt viền đen, `daylightBackground`, `immersiveCinema`, `zenWatch`, `respectReducedMotion: false`), giữ `liveWeather: false` và `London, United Kingdom` theo chuẩn CWS; cập nhật đồng bộ các ca test tương ứng trong `tests/`.

## 0.7.1 — 2026-11-21

- Fixed Watch black-bar auto-crop misses and sluggish lock-on (`vendor/ambient/content-main.js`, `src/ambient/ambient-vendor-bridge.js`): upgraded `workerCode$1` (`256x256`, `11` scanlines/side) and `BarDetection` with studio-black/noisy dark bar tolerance (`sum <= 54`, `maxC <= 22`, spread `<= 8`), fixed the bottom scanline bounds bug, enabled 4-sided independent cropping (`top`, `bottom`, `left`, `right`) with 2-axis cross-exclusion, dark-edge scene tolerance (`40%+`), corner watermark tolerance with burned-in subtitle protection, fade-to-black history preservation, `400ms` fast warmup acquisition, and immediate `0` reset via `updateSizes()` when `detectBarSize` turns off.
- Sửa lỗi bỏ sót viền đen và khóa chậm trên trang xem `/watch` (`vendor/ambient/content-main.js`, `src/ambient/ambient-vendor-bridge.js`): nâng cấp `workerCode$1` (`256x256`, `11` đường quét/cạnh) và `BarDetection` hỗ trợ viền đen studio/nhiễu nén (`sum <= 54`, `maxC <= 22`, lệch `<= 8`), sửa lỗi giới hạn quét biên đáy, bật cắt 4 cạnh độc lập (`top`, `bottom`, `left`, `right`) kèm loại trừ chéo 2 trục, chịu được `40%+` cảnh tối chạm mép, bỏ qua watermark nhỏ trong khi bảo vệ phụ đề rộng, không làm hỏng lịch sử khi fade-to-black, khóa nhanh `400ms` và trả viền về `0` ngay khi tắt `detectBarSize`.
- Fixed YouTube `/shorts` asymmetric letterbox misses, dim-scene flicker, and `2.39:1` ultra-wide cropping (`src/ambient/ambient-controller.js`, `src/ambient/ambient.css`): expanded `scanBarAxis` depth to `42%` with studio-black detection and `edgeSignalAt` 3px-inward `max(luma, maxC)` signal tiers so empty bottom bars stay cropped through dim scenes (`meanStopLuma ~10`) while baked-in top captions remain untouched (`top: 0`), preserved active crop across fade-to-black frames, and made `#shorts-player .html5-video-container` and `.ytp-cued-thumbnail-overlay` transparent behind the halo layer.
- Sửa cắt viền đen bất đối xứng, lỗi nhấp nháy khi cảnh tối và khung siêu rộng `2.39:1` trên `/shorts` (`src/ambient/ambient-controller.js`, `src/ambient/ambient.css`): mở rộng ngưỡng quét tới `42%` với nhận diện đen studio và `edgeSignalAt` đo `max(luma, maxC)` `3px` vào khung hình để giữ cắt đáy ổn định cả trong cảnh tối mà không lẹm phụ đề trên, giữ crop qua cảnh fade-to-black và cho `#shorts-player .html5-video-container`, `.ytp-cued-thumbnail-overlay` trong suốt theo halo.
- Applied runtime & background-tab performance optimizations and accurate media tint sampling (`vendor/ambient/content-main.js`, `src/ambient/ambient-controller.js`, `src/content/navigation.js`, `src/content/tint-sampler.js`, `tests/bar-detection-and-perf-regressions.js`, `tests/ambient-and-experience-regressions.js`): 4× smaller Watch bar-detection canvas (`512x512` → `256x256`), `1500ms` `resolveHaloBox()` layout caching and adaptive Shorts crop scan cadence (`350ms` → `1000ms`), skipping `navigation.js` 5s reconcile ticks while tabs are hidden (resyncing on `visibilitychange`), excluding near-black letterbox pixels from `tint-sampler.js` average tint calculations while skipping redundant rVFC timer work, and adding 10 regression tests.
- Tối ưu hiệu năng chạy nền & lấy màu kính chuẩn theo khung hình (`vendor/ambient/content-main.js`, `src/ambient/ambient-controller.js`, `src/content/navigation.js`, `src/content/tint-sampler.js`, `tests/bar-detection-and-perf-regressions.js`, `tests/ambient-and-experience-regressions.js`): giảm 4× kích thước canvas dò viền `/watch` (`512x512` → `256x256`), cache hình học `resolveHaloBox()` `1500ms` kèm giãn nhịp quét Shorts (`350ms` → `1000ms`), bỏ qua chu kỳ đối chiếu `5s` ở tab ẩn (đồng bộ lại khi mở tab qua `visibilitychange`), loại pixel viền đen khi tính màu kính ở `tint-sampler.js` và thêm 10 ca test hồi quy.

## 0.7.0 — 2026-11-14

- Synchronized Liquid Glass capsule styling (`--ylg-surface-tint-light`, `--ylg-opacity`, sheen, specular rim, `999px` pill geometry, Clear `0%`, Pale `>= 80%` `#111827` player icons & autoplay track) across the Search Bar and Player Control Bar, unified Home/Watch `#frosted-glass` opacity, narrowed guide hover (`> a#endpoint:hover`), and anchored `#frosted-glass` with `position: fixed; top: 0` so scrolled Watch comments never bleed behind the top-left YouTube logo (`liquid-components.css`, `player-surface.css`, `chrome-surface.css`, `opacity-ceiling.css`, `daylight-integration.css`, `youtube.css`).
- Đồng bộ toàn diện chất liệu Liquid Glass (màu tint, độ mờ, ánh kim, viền sáng, bo tròn `999px`, chế độ Clear `0%`, Pale `>= 80%` với icon Player & rãnh Autoplay `#111827`) giữa Thanh tìm kiếm và Thanh điều khiển Player, đồng nhất độ mờ `#frosted-glass` Trang chủ/Trang xem, thu gọn hover thanh bên (`> a#endpoint:hover`) và cố định `#frosted-glass` (`position: fixed; top: 0`) để bình luận khi cuộn không lọt sau logo YouTube (`liquid-components.css`, `player-surface.css`, `chrome-surface.css`, `opacity-ceiling.css`, `daylight-integration.css`, `youtube.css`).
- Restored Liquid Glass Snell refraction lenses (`var(--ylg-interface-lens)`, `url(#ylg-lens-player)`, `url(#ylg-lens-capsule)`, `url(#ylg-lens-control)`), `--ylg-lens-ab` chromatic aberration edge fringe, and hover / scrubber-seeker / active-playback / panel aberration lenses alongside Ambient Light, while preserving `.ytp-autohide` and `[data-ylg-lowfx="true"]` 120–144Hz fast paths (`liquid-components.css`, `interaction-performance.css`).
- Khôi phục khúc xạ Snell (`var(--ylg-interface-lens)`, `url(#ylg-lens-player)`, `url(#ylg-lens-capsule)`, `url(#ylg-lens-control)`), viền tán sắc `--ylg-lens-ab` và thấu kính hover / thanh tua / lúc đang phát / panel ngay cả khi bật Ambient Light, vẫn giữ luồng tối ưu 120–144Hz khi `.ytp-autohide` hoặc `[data-ylg-lowfx="true"]` (`liquid-components.css`, `interaction-performance.css`).
- Replaced `::after` dark scrims with smooth element `opacity` dimming for `immersiveCinema` (`0.18`, gated by `setCinemaArmed` / `data-ylg-cinema-armed="true"` with `onNavEvent` ignoring same-URL `"schedule"` ticks and binding late `<video>` mounts) and `zenWatch` (`0.16`), eliminating the transient dark bar over `ytd-watch-metadata` and half-cutoff dimming on `#secondary` / `ytd-comments` (`experience-features.css`, `experience-controls.js`).
- Thay lớp phủ tối `::after` bằng làm mờ qua `opacity` cho `immersiveCinema` (`0.18`, khóa chuyển cảnh bằng `setCinemaArmed` / `data-ylg-cinema-armed="true"` cùng `onNavEvent` bỏ qua tick `"schedule"` cùng URL và gắn muộn `<video>`) và `zenWatch` (`0.16`), loại bỏ vệt tối chớp trên `ytd-watch-metadata` và lỗi cắt nửa `#secondary` / `ytd-comments` (`experience-features.css`, `experience-controls.js`).
- Fixed Ambient Light `Off` / `Eco Minimal` / Master Switch teardown, live WebGL FBO resizing (`Eco / Balanced / High / Auto`), and OS `prefers-reduced-motion: reduce` opt-in unblocking, and upgraded YouTube `/shorts`: enabled `modes.shorts` in `crystal` / `frosted` / `cinema` profiles, suppressed native `#shorts-cinematic-container` / `#cinematic-shorts-scrim` / `ytd-shorts #cinematic-container`, switched `#ylg-shorts-glow` to a `96x54` player-anchored halo without `object-fit: cover`, added `64x112` strict full-width/height 2-axis `detectShortsBars()` scanning (`>= 7%` threshold, symmetry check, `1px` safety backoff preserving captions; `data-ylg-shorts-cropped="1"` + `--ylg-shorts-crop-*`) with stream/route-swap rescanning, and kept `12px` rounded corners on `#shorts-player` with synced glass pills on `reel-action-bar-view-model` (`settings.js`, `popup.js`, `ambient-vendor-bridge.js`, `ambient-controller.js`, `ambient.css`, `youtube.css`).
- Sửa triệt để tắt Ambient Light / `Eco Minimal` / công tắc tổng, cập nhật buffer WebGL trực tiếp (`Eco / Balanced / High / Auto`), tự gỡ chặn `prefers-reduced-motion: reduce` khi người dùng chủ động bật và nâng cấp toàn diện YouTube `/shorts`: bật `modes.shorts` trong cấu hình `crystal` / `frosted` / `cinema`, ẩn lớp nền gốc `#shorts-cinematic-container` / `#cinematic-shorts-scrim` / `ytd-shorts #cinematic-container`, nâng `#ylg-shorts-glow` thành quầng sáng `96x54` bám khung phát bỏ `object-fit: cover`, bổ sung quét toàn hàng/cột `64x112` ở `detectShortsBars()` (ngưỡng `>= 7%`, kiểm tra đối xứng, lùi `1px` tránh cắt chữ tiêu đề; đặt `data-ylg-shorts-cropped="1"` + `--ylg-shorts-crop-*`) kèm quét lại khi đổi nguồn/lướt Short, giữ bo góc `12px` cho `#shorts-player` và đồng bộ kính trên `reel-action-bar-view-model` (`settings.js`, `popup.js`, `ambient-vendor-bridge.js`, `ambient-controller.js`, `ambient.css`, `youtube.css`).

## 0.6.0 — 2026-11-13

- Redesigned active sidebar & mini-guide navigation items with a neutral frosted Liquid Glass capsule and a 3px glowing `--ylg-accent` indicator bar, and fixed the two-part split headbar (`chrome-surface.css`, `opacity-ceiling.css`, `daylight-integration.css`) by scoping `:has(#frosted-glass)` cleanly to `ytd-app > #content > #frosted-glass` and removing the duplicate `@layer ylg-ceiling` `--ylg-chrome-scrim` paint pass over `ytd-masthead`.
- Thiết kế lại ô đang chọn ở thanh bên và mini-guide bằng viên kính mờ trung tính kèm thanh sáng `--ylg-accent` 3px, đồng thời sửa dứt điểm lỗi headbar chia làm 2 phần (`chrome-surface.css`, `opacity-ceiling.css`, `daylight-integration.css`) do bộ chọn `:has(> #frosted-glass)` bỏ sót `#frosted-glass` trong `#content` và tầng `@layer ylg-ceiling` phủ trùng lớp scrim lên `ytd-masthead`.
- Expanded **Ambient Light** controls with **Flicker Reduction** (`flickerReduction`), **Auto Letterbox Detection** (`detectBarSize`), **Glass Rim Sync** (`glassSync`), **Directional Glow** (`full` / `sides` / `topBottom`) + **Video Shadow** (`videoShadow`), **Shorts Vertical Glow** (`modes.shorts`), and **Energy Saver** + **Vibrance & Contrast** (`energySaver`, `vibrance`, `contrast`).
- Mở rộng bộ điều khiển **Ambient Light** với **Giảm nhấp nháy** (`flickerReduction`), **Tự động phát hiện viền đen** (`detectBarSize`), **Đồng bộ viền kính** (`glassSync`), **Hướng ánh sáng** (`full` / `sides` / `topBottom`) + **Bóng đổ video** (`videoShadow`), **Ambient cho YouTube Shorts** (`modes.shorts`), và **Tiết kiệm năng lượng** + **Độ rực & Tương phản** (`energySaver`, `vibrance`, `contrast`).
- Added **Immersive Cinema** idle dimming (`immersiveCinema`), quick **Keyboard Hotkeys** (`Alt+Shift+G`, `Alt+Shift+A`, `Alt+Shift+D`) with a compositor-only Liquid Glass HUD toast (`hotkeys`), and **Clean / Zen Layout** toggles (**Hide Shorts** `hideShortsShelf` & **Zen Watch** `zenWatch`).
- Bổ sung chế độ **Rạp phim nhập vai** tự làm mờ UI khi rảnh (`immersiveCinema`), **Phím tắt nhanh** (`Alt+Shift+G`, `Alt+Shift+A`, `Alt+Shift+D`) kèm thẻ thông báo HUD kính lỏng thuần compositor (`hotkeys`), và chế độ **Gọn gàng / Zen** (**Ẩn Shorts** `hideShortsShelf` & **Zen Watch** `zenWatch`).
- Applied 120–144Hz compositor and GPU optimizations: async downscaled `createImageBitmap` letterbox sampling in `vendor/ambient/content-main.js`, childless `::after` `SolidColorDrawQuad` dimming overlays in `experience-features.css`, flattened Watch panel stacking contexts in `hover-refinement.css`, and autohide gating for player backdrop passes in `interaction-performance.css`.
- Tối ưu hiệu năng 120–144Hz cho compositor & GPU: lấy mẫu viền đen bất đồng bộ bằng `createImageBitmap` hạ tỷ lệ trong `vendor/ambient/content-main.js`, dùng lớp phủ `::after` không con `SolidColorDrawQuad` trong `experience-features.css`, làm phẳng ngữ cảnh xếp chồng panel xem video ở `hover-refinement.css` và ngắt backdrop phụ khi thanh điều khiển tự ẩn ở `interaction-performance.css`.

## 0.5.1 — 2026-11-12

- Fixed **Live sun & weather** (`[data-live="true"][data-weather="rain"|"storm"]`) so real-time rain and thunderstorm cities automatically render an overcast storm sky and outdoor falling rain streaks even when the manual **RAIN** glass-droplet toggle is off.
- Sửa lỗi **Thời tiết thực (Live weather)** (`[data-live="true"][data-weather="rain"|"storm"]`) để các thành phố đang mưa hoặc giông bão tự động hiển thị bầu trời mây giông u ám và hiệu ứng mưa rơi ngoài trời ngay cả khi nút **RAIN** (giọt nước bám kính) đang tắt.

## 0.5.0 — 2026-11-12

- Added 1-click **Style Profiles** (*Crystal Clear*, *Tahoe Frosted*, *Cinema Glow*, *Eco Minimal*), cross-device `chrome.storage.sync` mirroring, JSON settings **Export / Import**, and native English + Vietnamese (`_locales/en`, `_locales/vi`) popup localization.
- Thêm thanh **Cấu hình nhanh** 1 chạm (*Trong suốt pha lê*, *Kính mờ Tahoe*, *Rạp phim rực rỡ*, *Tiết kiệm tối giản*), đồng bộ cài đặt qua `chrome.storage.sync`, **Xuất / Nhập** tệp JSON và bản địa hóa gốc Anh/Việt (`_locales/en`, `_locales/vi`) cho Popup.
- Migrated Ambient Light execution to native Manifest V3 `"world": "MAIN"` content scripts (removing dynamic cross-origin tag injection and `web_accessible_resources`) and replaced 753 KB static debanding PNGs with cached procedural `<canvas>` noise, cutting release ZIP size by **70%** (~309 KB).
- Chuyển Ambient Light sang cơ chế MV3 `"world": "MAIN"` gốc (loại bỏ tiêm thẻ cross-origin và `web_accessible_resources`) và thay thế 753 KB ảnh nhiễu PNG bằng nhiễu procedural `<canvas>` có bộ nhớ đệm, giảm **70%** dung lượng gói ZIP (~309 KB).
- Introduced explicit CSS `@layer` cascade architecture (`ylg-a11y`, `ylg-ceiling`, `ylg-states`, `ylg-components`, `ylg-tokens`), eliminated repeated-selector specificity hacks, fused the `y = 56px` masthead-to-sidebar seam under Time-of-day sky backgrounds, and improved dark-mode secondary metadata contrast over bright Ambient Light.
- Áp dụng kiến trúc phân tầng CSS `@layer`, xóa bỏ các selector lặp class tăng độ ưu tiên, làm liền mạch đường nối `y = 56px` giữa thanh đầu trang và thanh bên khi bật nền trời theo giờ, đồng thời tăng độ rõ chữ phụ trong giao diện tối trên nền Ambient sáng.
- Refined fresh-install defaults (`theme: "auto"`, `blur: 14px`, `opacity: 37%`), fixed channel-page live weather messaging, eliminated YouTube Blob Worker CSP & Canvas2D readback warnings, removed dead Sentry telemetry code, excluded `/embed/*`, `/live_chat*` and `/tv*` frames, and added automated Node 22 GitHub Actions CI + tag release workflows.
- Tinh chỉnh mặc định cài mới (`theme: "auto"`, `blur: 14px`, `opacity: 37%`), sửa kết nối thời tiết trên trang kênh, triệt tiêu lỗi CSP Blob Worker & cảnh báo Canvas2D trên YouTube, gỡ bỏ mã Sentry thừa, loại trừ khung `/embed/*`, `/live_chat*`, `/tv*` và bổ sung quy trình CI/Release tự động trên GitHub Actions.

## 0.4.80 — 2026-11-10

- Official release, including the light-mode, sky visibility, opacity and optional system-motion fixes developed in 0.4.70–0.4.79.
- Phát hành chính thức, tổng hợp các sửa lỗi light mode, độ rõ nền trời, Opacity và tùy chọn giảm chuyển động từ 0.4.70–0.4.79.
- Glass tint gradually eases into opaque white across the upper opacity range. The 99–100% step no longer swaps the surface colour or reading palette abruptly.
- Kính chuyển dần từ màu tint sang trắng đục ở vùng Opacity cao; bỏ bước đổi màu nền và màu chữ đột ngột giữa 99–100%.

## 0.4.79 — 2026-11-08

- Opacity 100% now uses solid white for the masthead and glass panels, independent of tint or sampled video colour. Reading text uses dark ink without Ambient text glow; lowering opacity restores the selected tint.
- Opacity 100% dùng nền trắng đặc cho headbar và panel kính, không bị màu tint hoặc video làm tối nền. Chữ nội dung dùng màu tối, bỏ bóng sáng của Ambient; giảm Opacity sẽ khôi phục màu tint đã chọn.

## 0.4.78 — 2026-11-08

- Headbar and panel fills now use the same opacity/tint scrim throughout the slider range. Removed independent light-mode and sky-headbar opacity floors and additive panel fill gradients; retained separate reading-text and accessibility rules.
- Headbar và panel dùng chung lớp màu/Opacity trên toàn thanh kéo. Bỏ mức đục riêng của light mode, headbar nền trời và gradient nền panel chồng lớp; giữ xử lý màu chữ và khả năng tiếp cận riêng.

## 0.4.77 — 2026-11-08

- Opacity 100% now reaches alpha 1 instead of 0.85. Panel, hero and floating glass surfaces receive a solid tint at the maximum; existing saved alpha values remain unchanged.
- Opacity 100% đạt alpha 1 thay vì 0.85; panel và cửa sổ kính có nền đặc ở mức tối đa. Giữ nguyên giá trị alpha đã lưu trước đó.

## 0.4.76 — 2026-11-08

- Light-mode video reading content uses bright text with a restrained shadow when glass opacity is below 0.6; at higher opacity it returns to native dark text. The glass opacity remains unchanged, and masthead/player/button palettes remain independent.
- Vùng chữ nội dung video trong light mode chuyển sang chữ sáng có bóng nhẹ khi alpha kính dưới 0.6, trở lại chữ tối khi alpha cao hơn. Giữ nguyên Opacity kính và màu riêng của thanh đầu trang, nút, bộ điều khiển video.

## 0.4.75 — 2026-11-07

- Light-mode Ambient surfaces now share the glass Opacity value across panels, masthead and unselected chips. Removed fixed opaque fills; Opacity zero keeps the clear-material state.
- Đồng bộ Opacity của panel, thanh đầu trang và chip chưa chọn trong light mode với kính; bỏ nền đục cố định, Opacity bằng 0 giữ chế độ trong suốt.

## 0.4.74 — 2026-11-07

- Light YouTube appearance now keeps neutral pale reading surfaces behind metadata, comments, recommendations and the masthead when Ambient Light is active; unselected topic chips also retain dark readable text on a pale surface.
- Hiệu chỉnh giao diện YouTube sáng khi bật Ambient: thêm nền sáng trung tính sau vùng thông tin video, bình luận, gợi ý và thanh đầu trang; chip chủ đề giữ chữ tối dễ đọc trên nền sáng.

## 0.4.73 — 2026-11-07

- Fixed the ambient CSS still hiding a running engine after turning off Follow system reduced motion. Forced-colour suppression remains active.
- Sửa CSS vẫn ẩn Ambient dù engine đã chạy sau khi bỏ chọn Follow system reduced motion. Chế độ tương phản cao vẫn tắt hiệu ứng trang trí.

## 0.4.72 — 2026-11-07

- Added **Follow system reduced motion**, enabled by default. Turn it off to use Motion effects, Animate sky and Ambient Light independently of the browser's reduced-motion signal. Each effect keeps its own switch.
- Thêm **Follow system reduced motion**, mặc định bật. Bỏ chọn để Motion effects, Animate sky và Ambient Light hoạt động độc lập với tín hiệu giảm chuyển động của trình duyệt; từng hiệu ứng vẫn có công tắc riêng.

## 0.4.71 — 2026-11-07

- Lift the night sky's blue atmosphere at moderate background intensity while preserving star highlights and the separate rain treatment.
- Tăng độ rõ của sắc trời đêm khi cường độ nền ở mức vừa; giữ sao sáng và xử lý nền mưa riêng.

## 0.4.70 — 2026-11-07

- Light-theme RAIN uses a pale overcast veil so native dark text and navigation icons remain readable over the sky.
- Nâng sáng nền mưa trong giao diện sáng để chữ đen và biểu tượng điều hướng dễ đọc.

## 0.4.69 — 2026-11-07

- Make the channel tab toolbar transparent independently of the masthead glass.
- Tách hàng tab kênh thành nền trong suốt, giữ lớp kính của thanh đầu trang.

## 0.4.68 — 2026-11-07

- Restore the masthead glass above scrolling channel headers, keep a readable minimum sky-navigation fill, and style the sticky channel tab toolbar consistently.
- Sửa lớp kính đầu trang bị ẩn hoặc nằm dưới nội dung kênh khi cuộn; giữ nền điều hướng dễ đọc và đồng bộ kính cho hàng tab kênh.

## 0.4.67 — 2026-11-06

- Suspend live-video glass sampling across player controls while dragging the seek bar; keep drag tracking active with Motion effects off or reduced motion enabled.
- Giảm tải lọc kính trên bộ điều khiển khi kéo thanh tua; nhận diện kéo hoạt động cả khi tắt Motion effects hoặc bật giảm chuyển động.

## 0.4.66 — 2026-11-06

- Keep sky, Live weather and RAIN backgrounds on channel pages and channel tabs, including direct links and navigation from Home/Search.
- Giữ nền trời, Live weather và RAIN trên trang kênh và các tab của kênh, cả khi mở trực tiếp hoặc chuyển từ Trang chủ/Tìm kiếm.

## 0.4.65 — 2026-11-06

### English
- Fixed Live weather keeping rain and wet-glass effects enabled after switching RAIN off. The switch now controls both visual effects directly while solar lighting and weather data continue updating.

### Tiếng Việt
- Sửa Live weather giữ mưa và nước bám kính khi đã tắt RAIN. Công tắc giờ điều khiển trực tiếp cả hai hiệu ứng, trong khi ánh sáng mặt trời và dữ liệu thời tiết vẫn cập nhật.

## 0.4.64 — 2026-11-06

### English
- Added **RAIN** in Time-of-day background: turn on visual rain on Home and Search in any sky scene, even with Live weather off.
- Heavy rain adds dense falling streaks, a gloomy overcast sky and water beads/trails on glass. The preference is saved; Animate sky controls its movement.
- No weather permission or rain audio is added by this switch.

### Tiếng Việt
- Thêm **RAIN** trong Time-of-day background: bật mưa trên Trang chủ/Tìm kiếm ở mọi cảnh trời, kể cả khi tắt Live weather.
- Mưa lớn có các lớp vệt rơi dày, trời âm u và giọt/vệt nước bám trên kính. Lựa chọn được lưu; Animate sky điều khiển chuyển động.
- Công tắc này không xin quyền thời tiết hay thêm âm thanh mưa.

## 0.4.63 — 2026-11-06

Public beta incorporating the local 0.4.59–0.4.62 candidates below. / Bản beta công khai tổng hợp các bản thử nội bộ 0.4.59–0.4.62 bên dưới.

### English
- Fixed Home hover previews appearing 56px below their thumbnails with the sky background enabled. The sky no longer changes the native preview's positioning reference.
- Restored a bounded glass header when the sky is enabled and panel Opacity is 0. Low-FX uses a solid fallback; system transparency and forced-colour preferences remain supported.
- Includes the procedural sky, optional city-based sun/weather, independent sky animation, Motion/Ambient fixes and lighter seek/volume hover effects from the local candidates.
- Expanded both READMEs with sky setup, optional weather access, the header behaviour and update instructions that retain saved settings.

### Tiếng Việt
- Sửa preview khi rê chuột ở Trang chủ bị lệch xuống 56px so với thumbnail lúc bật nền trời. Nền không còn đổi mốc định vị preview gốc của YouTube.
- Khôi phục lớp kính giới hạn trong headbar khi bật nền trời và Opacity của panel bằng 0. Low-FX dùng nền đặc dự phòng; vẫn hỗ trợ tùy chọn độ trong suốt và màu tương phản của hệ thống.
- Bao gồm nền trời procedural, mặt trời/thời tiết theo thành phố tùy chọn, Animate sky độc lập, các sửa lỗi Motion/Ambient và hiệu ứng hover tua/âm lượng nhẹ hơn từ các bản thử nội bộ.
- Bổ sung README Anh/Việt: cách bật nền trời, quyền thời tiết tùy chọn, hành vi headbar và cách cập nhật giữ cài đặt.

## 0.4.62 — 2026-11-06

### English
- Added an original, continuous WebGL sky: procedural cloud structure, atmospheric colour, sunlight and a textured night sky. No generated background images or four-image crossfade.
- Hidden tabs stop sky drawing, still mode stops recurring draws, and WebGL failure restores the CSS fallback.
- Save the Live weather choice before asking browser permission so a closing popup does not discard it; added an explicit **Allow weather access** retry and visible build version.
- Removed live-video backdrop sampling from the moving seek lens; kept its transparent fill and specular rim. Native seek previews keep native positioning without the extra entrance animation.

### Tiếng Việt
- Thêm bầu trời WebGL liên tục: mây dựng bằng thuật toán, màu khí quyển, ánh mặt trời và trời đêm có chi tiết. Không dùng ảnh nền tạo sẵn hoặc chuyển giữa bốn ảnh.
- Dừng vẽ nền trời khi tab ẩn, tắt vòng vẽ khi giữ cảnh tĩnh và dùng nền CSS nếu WebGL lỗi.
- Lưu lựa chọn Live trước khi hỏi quyền để tránh mất khi popup đóng; bổ sung **Allow weather access** và số phiên bản đang chạy.
- Bỏ lấy mẫu video nền ở thấu kính tua đang di chuyển, giữ lớp trong và viền sáng; preview tua dùng vị trí gốc, không cộng thêm animation xuất hiện.

## 0.4.61 — 2026-11-06

### English
- Added optional **Live sun & weather** for Home/Search in Auto, with Hà Nội as the initial city and explicit city search.
- Solar lighting is computed locally from the selected coordinates and UTC time. Weather adds clouds, rain, fog or snow using Open-Meteo model data.
- Added optional weather-host permission, shared 15-minute cache, request deduplication and offline fallback. Hidden tabs stop sky timers; no per-frame JavaScript or video capture is added.
- Kept **Animate sky** independent of interface motion. Manual scenes and existing settings remain available.

### Tiếng Việt
- Thêm **Live sun & weather** tùy chọn cho Trang chủ/Tìm kiếm ở Auto, mặc định Hà Nội và có tìm thành phố.
- Tính ánh sáng mặt trời trên máy theo tọa độ và giờ UTC; bổ sung mây, mưa, sương hoặc tuyết theo dữ liệu mô hình Open-Meteo.
- Xin quyền kết nối thời tiết khi sử dụng, lưu đệm chung 15 phút, gộp yêu cầu giữa các tab và có phương án khi mất mạng. Tab ẩn dừng bộ hẹn giờ nền; không thêm JavaScript chạy mỗi khung hình hay chụp video.
- Giữ **Animate sky** độc lập với chuyển động giao diện; vẫn chọn được các cảnh thủ công.

## 0.4.60 — 2026-11-06

### English

- Fixed the sky being hidden by Ambient Light's opaque page fill after returning from a video. Home/Search sky rules now survive the vendor stylesheet loading later; video-page ambient is restored when leaving those routes.
- Expanded the night scene with a cratered moon, a denser star field and a slowly drifting Milky Way band. The scene uses four decorative layers with transform/opacity animation.
- Added **Animate sky**, independent of interface **Motion effects**. Reduced motion and hidden tabs still pause the sky.

### Tiếng Việt

- Sửa lỗi bầu trời bị lớp nền đặc của Ambient Light che sau khi quay về từ video. Nền Trang chủ/Tìm kiếm vẫn hiển thị khi CSS Ambient được nạp muộn; Ambient ở trang video được trả lại khi rời các trang này.
- Bổ sung mặt trăng có chi tiết bề mặt, nhiều sao hơn và dải Ngân Hà trôi chậm. Cảnh dùng bốn lớp trang trí, chỉ chuyển động bằng transform/opacity.
- Thêm **Animate sky** riêng với **Motion effects** của giao diện. Nền vẫn dừng khi hệ thống yêu cầu giảm chuyển động hoặc tab bị ẩn.

## 0.4.59 — 2026-11-06

### English

- Fixed Ambient Light switching off and leaving a black backdrop when **Motion effects** was disabled.
- Motion off now suspends hover magnification, panel movement and hover-driven column stacking. Static glass and the saved hover preference are retained.
- Added a hint explaining that Motion effects and Ambient Light are independent.
- Reduced seek/volume hover work: pause video-to-CPU tint readback during interaction and use a lighter thumb/capsule backdrop while retaining the glass fill and rim. Native seeking and volume controls are unchanged.
- Replaced chip SVG displacement with a capped, static glass blur to address split/flickering text at the top of the page. Removed unused chip lens texture work.
- Added an optional time-of-day sky on Home and Search: morning sun, daytime sky, sunset and stars at night. Auto uses the device's local clock; Motion off keeps a still scene.
- Reduced interaction polling during video tint sampling.

### Tiếng Việt

- Sửa lỗi tắt **Motion effects** làm Ambient Light tắt theo và nền trở thành màu đen.
- Khi Motion off, tạm dừng phóng đại hover, chuyển động panel và đổi thứ tự lớp cột theo hover. Giữ kính tĩnh và lựa chọn hover đã lưu.
- Thêm chú thích trong bảng cài đặt để làm rõ Motion effects và Ambient Light hoạt động độc lập.
- Giảm tải khi hover thanh tua/âm lượng: tạm ngưng đọc màu video về CPU trong lúc tương tác và dùng lớp nền kính nhẹ hơn, giữ màu kính và viền. Giữ nguyên cách tua và chỉnh âm lượng của YouTube.
- Thay bộ lọc méo SVG của chip bằng blur kính tĩnh có giới hạn để xử lý chữ tách đôi/nhấp nháy ở đầu trang. Bỏ phần tạo texture kính không còn dùng cho chip.
- Thêm nền theo thời gian tùy chọn ở Trang chủ và Tìm kiếm: mặt trời buổi sáng, trời ban ngày, hoàng hôn và sao ban đêm. Auto dùng giờ máy; tắt Motion giữ cảnh tĩnh.
- Giảm tần suất dò trạng thái tương tác khi lấy màu video.

## 0.4.58 — 2026-11-05

Changes since the first public beta, 0.4.53.

### English

- Added wheel adjustment for settings sliders, using their existing steps and save behaviour.
- Added **Hover effects**, independent of **Motion effects**.
- Added **Follow system transparency**. Glass stays transparent by default; system mode uses solid surfaces when reduced transparency is requested.
- Matched solid header/sidebar colours to YouTube's light or dark appearance, keeping text readable when system and site themes differ.
- Changed hover selection for video details, comments and recommendations to use their original layout bounds. The selected panel appears above panels that are shrinking.
- Added an optional English/Vietnamese feedback page after uninstall, with reasons, a comment box, an email draft and a copy option. No answers are sent automatically.

### Tiếng Việt

- Thêm chỉnh slider bằng con lăn chuột, giữ nguyên từng nấc và cách lưu cài đặt.
- Thêm **Hover effects** để bật/tắt hover riêng với **Motion effects**.
- Thêm **Follow system transparency**. Mặc định giữ kính trong suốt; có thể bật tùy chọn này để dùng nền đặc theo yêu cầu của hệ thống.
- Đồng bộ màu nền đặc của headbar/sidebar với giao diện sáng hoặc tối của YouTube, tránh chữ và nền lệch màu.
- Chọn hover cho chi tiết video, bình luận và đề xuất theo khung gốc. Panel đang chọn nằm trên các panel đang thu lại.
- Thêm trang góp ý tự nguyện Anh/Việt khi gỡ extension: chọn lý do, nhập góp ý, mở bản nháp email hoặc sao chép nội dung. Không tự động gửi câu trả lời.

## 0.4.53 — 2026-11-05

First public beta: Liquid Glass, Ambient Light, interface animations, saved preferences and English/Vietnamese installation guides.

Bản beta công khai đầu tiên: Liquid Glass, Ambient Light, chuyển động giao diện, lưu cài đặt và hướng dẫn cài đặt Anh/Việt.
