(function () {
  'use strict';

  
  let console;
  
  (function () {
    const preMessage = 'Ambient light for YouTube™ |';
  
    const enrich = (...args) => {
      if (args.length <= 0) return args;
  
      if (typeof args[0] === 'string') {
        const [firstArg, ...postArgs] = args;
        return [`${preMessage} ${firstArg}`, ...postArgs];
      }
  
      return [preMessage, ...args];
    };
  
    console = {
      log: (...args) => globalThis.console.log(...enrich(...args)),
      debug: (...args) => globalThis.console.debug(...enrich(...args)),
      warn: (...args) => globalThis.console.warn(...enrich(...args)),
      error: (...args) => globalThis.console.error(...enrich(...args)),
      dir: (...args) => globalThis.console.dir(...args),
    };
  })();


  const uuidv4 = () => {
    return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  };
  let errorHandler = ex => {
    console.error(ex);
  };
  const setErrorHandler = handler => {
    errorHandler = handler;
  };
  let displayErrorHandler;
  const setDisplayErrorHandler = handler => {
    displayErrorHandler = handler;
  };
  const wrapErrorHandlerHandleError = (stack, ex, reportOnce, reported) => {
    if (reportOnce) {
      if (reported.includes(ex.message)) return;
      reported.push(ex.message);
    }
    appendErrorStack(stack, ex);
    if (errorHandler) errorHandler(ex);
    if (displayErrorHandler) displayErrorHandler(ex);
  };
  const withErrorHandler = (callback, reportOnce, stack, reported) => {
    const callbackName = callback.name || 'anonymous';
    const container = {
      [callbackName]: (...args) => {
        try {
          return callback(...args);
        } catch (ex) {
          wrapErrorHandlerHandleError(stack, ex, reportOnce, reported);
        }
      }
    };
    return container[callbackName];
  };
  const withAsyncErrorHandler = (callback, reportOnce, stack, reported) => {
    const callbackName = callback.name || 'anonymous';
    const container = {
      [callbackName]: async (...args) => {
        try {
          return await callback(...args);
        } catch (ex) {
          wrapErrorHandlerHandleError(stack, ex, reportOnce, reported);
        }
      }
    };
    return container[callbackName];
  };
  const wrapErrorHandler = (callback, reportOnce = false) => (callback.constructor.name === 'AsyncFunction' ? withAsyncErrorHandler : withErrorHandler)(callback, reportOnce, new Error().stack, []);
  const setTimeout$1 = (handler, timeout) => {
    return globalThis.setTimeout(wrapErrorHandler(handler), timeout);
  };
  const eventListenerCallbacks = [];
  function on(elem, eventNames, callback, options, reportOnce = false) {
    try {
      const stack = new Error().stack;
      const callbacksName = `on_${eventNames.split(' ').join('_')}`;
      let reported = [];
      const namedCallbacks = {
        [callbacksName]: async (...args) => {
          try {
            await callback(...args);
          } catch (ex) {
            if (reportOnce) {
              if (reported.includes(ex.message)) return;
              reported.push(ex.message);
            }
            const e = args.length ? args[0] : {};
            const type = e.type === 'keydown' ? `${e.type} keyCode: ${e.keyCode}` : e.type;
            ex.message = `${ex.message} \nOn event: ${type}`;
            try {
              if (elem) {
                ex.message = `${ex.message} \nElem: ${elem.toString()} ${elem.nodeName || ''}#${elem.id || ''}.${elem.className || ''}`;
              }
            } catch (elemEx) {
              ex.details = {
                ...(ex.details || {}),
                elemEx
              };
            }
            try {
              if (e !== null && e !== void 0 && e.target) {
                ex.message = `${ex.message} \nTarget: ${e.target.toString()} ${e.target.nodeName || ''}#${e.target.id || ''}.${e.target.className || ''}`;
              }
            } catch (targetEx) {
              ex.details = {
                ...(ex.details || {}),
                targetEx
              };
            }
            try {
              if (e !== null && e !== void 0 && e.currentTarget) {
                ex.message = `${ex.message} \nCurrentTarget: ${e.currentTarget.toString()} ${e.currentTarget.nodeName || ''}#${e.currentTarget.id || ''}.${e.currentTarget.className || ''}`;
              }
            } catch (currentTargetEx) {
              ex.details = {
                ...(ex.details || {}),
                currentTargetEx
              };
            }
            ex.details = {
              ...(ex.details || {}),
              eventNames,
              options,
              reportOnce
            };
            appendErrorStack(stack, ex);
            if (errorHandler) errorHandler(ex);
          }
        }
      };
      const eventListenerCallback = namedCallbacks[callbacksName];
      const eventNamesList = eventNames.split(' ');
      const existingEventListenerCallback = eventListenerCallbacks.find(e => e.args.elem === elem && e.args.callback === callback && JSON.stringify(e.args.options) === JSON.stringify(options));
      for (const eventName of eventNamesList) {
        if (existingEventListenerCallback) {
          if (existingEventListenerCallback.args.eventNamesList.includes(eventName)) {
            continue;
          } else {
            existingEventListenerCallback.args.eventNamesList.push(eventName);
          }
        }
        elem.addEventListener(eventName, eventListenerCallback, options);
      }
      if (!existingEventListenerCallback) {
        eventListenerCallbacks.push({
          args: {
            elem,
            eventNamesList,
            callback,
            options
          },
          callback: eventListenerCallback
        });
      }
    } catch (ex) {
      ex.details = {
        eventNames,
        options,
        reportOnce
      };
      try {
        if (elem) {
          ex.message = `${ex.message} \nFor element: ${elem.toString()} ${elem.nodeName || ''}#${elem.id || ''}.${elem.className || ''}`;
        }
      } catch (elemEx) {
        ex.details = {
          ...(ex.details || {}),
          elemEx
        };
      }
      console.log('catched', ex);
      throw ex;
    }
  }
  function off(elem, eventNames, callback) {
    try {
      const list = eventNames.split(' ');
      for (const eventName of list) {
        const eventListenerCallback = eventListenerCallbacks.find(e => e.args.elem === elem && e.args.callback === callback && e.args.eventNamesList.includes(eventName));
        if (!eventListenerCallback) continue;
        eventListenerCallback.args.eventNamesList.splice(eventListenerCallback.args.eventNamesList.indexOf(eventName), 1);
        if (eventListenerCallback.args.eventNamesList.length === 0) {
          eventListenerCallbacks.splice(eventListenerCallbacks.indexOf(eventListenerCallback), 1);
        }
        elem.removeEventListener(eventName, eventListenerCallback.callback, eventListenerCallback.args.options);
      }
    } catch (ex) {
      ex.details = {
        eventNames
      };
      try {
        if (elem) {
          ex.message = `${ex.message} \nFor element: ${elem.toString()} ${elem.nodeName || ''}#${elem.id || ''}.${elem.className || ''}`;
        }
      } catch (elemEx) {
        ex.details = {
          ...(ex.details || {}),
          elemEx
        };
      }
      throw ex;
    }
  }
  const raf = callback => requestAnimationFrame(wrapErrorHandler(callback));
  const colorSpace = globalThis.matchMedia?.('(color-gamut: p3)')?.matches ? 'display-p3' : 'srgb';
  const extendedColorSpace = globalThis.matchMedia?.('(color-gamut: rec2020)')?.matches ? 'rec2020' : globalThis.matchMedia?.('(color-gamut: p3)')?.matches ? 'display-p3' : 'srgb';
  const ctxOptions = {
    imageSmoothingQuality: 'low',
    colorSpace,
    extendedColorSpace
  };
  class Canvas {
    constructor(width, height, pixelated) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      if (pixelated) {
        canvas.style.imageRendering = 'pixelated';
      }
      return canvas;
    }
  }
  class SafeOffscreenCanvas {
    constructor(width, height, pixelated) {
      if (typeof OffscreenCanvas !== 'undefined') {
        return new OffscreenCanvas(width, height);
      } else {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        if (pixelated) {
          canvas.style.imageRendering = 'pixelated';
        }
        return canvas;
      }
    }
  }
  function requestIdleCallback(callback, options, reportOnce = false) {
    return globalThis.requestIdleCallback ? globalThis.requestIdleCallback(wrapErrorHandler(callback, reportOnce), options) : globalThis.setTimeout(wrapErrorHandler(callback, reportOnce), 1);
  }
  const appendErrorStack = (stack, ex) => {
    try {
      var _ref;
      const stackToAppend = stack === null || stack === void 0 ? void 0 : stack.substring((stack === null || stack === void 0 ? void 0 : stack.indexOf('\n')) + 1);
      const stackToSearch = stackToAppend === null || stackToAppend === void 0 ? void 0 : stackToAppend.substring((stackToAppend === null || stackToAppend === void 0 ? void 0 : stackToAppend.indexOf('\n')) + 1);
      const alreadyContainsStack = ((_ref = (ex === null || ex === void 0 ? void 0 : ex.stack) || (ex === null || ex === void 0 ? void 0 : ex.message) || (ex === null || ex === void 0 ? void 0 : ex.toString())) === null || _ref === void 0 ? void 0 : _ref.indexOf(stackToSearch)) !== -1;
      if (!alreadyContainsStack) {
        ex.stack = `${ex.stack || ex.message || ex.toString()}\n${stackToAppend}`;
      }
    } catch (ex) {
      console.warn(ex);
    }
  };
  let _supportsWebGL;
  const supportsWebGL = () => {
    if (_supportsWebGL === undefined) {
      try {
        var _document$createEleme, _document$createEleme2;
        _supportsWebGL = !!globalThis.WebGLRenderingContext && (!!((_document$createEleme = document.createElement('canvas')) !== null && _document$createEleme !== void 0 && _document$createEleme.getContext('webgl')) || !!((_document$createEleme2 = document.createElement('canvas')) !== null && _document$createEleme2 !== void 0 && _document$createEleme2.getContext('webgl2')));
      } catch {
        _supportsWebGL = false;
      }
    }
    return _supportsWebGL;
  };
  let _supportsColorMix;
  const supportsColorMix = () => {
    if (_supportsColorMix === undefined) {
      try {
        _supportsColorMix = CSS.supports('background-color: color-mix(in srgb, #000 0%, #000)');
      } catch {
        _supportsColorMix = false;
      }
    }
    return _supportsColorMix;
  };
  const isWatchPageUrl = () => ['/watch', '/live/'].some(path => location.pathname.startsWith(path)) || isEmbedPageUrl();
  const isEmbedPageUrl = () => {
    var _location$pathname;
    return (_location$pathname = location.pathname) === null || _location$pathname === void 0 ? void 0 : _location$pathname.startsWith('/embed/');
  };
  const getCookie = async name => globalThis.cookieStore ? await cookieStore.get(name) : document.cookie.split('; ').map(cookie => {
    const nameValue = cookie.split(/=(.*)/s);
    return {
      name: nameValue[0],
      value: nameValue[1]
    };
  }).find(cookie => cookie.name === name);
  const networkStateToString = value => (({
    0: 'NETWORK_EMPTY',
    1: 'NETWORK_IDLE',
    2: 'NETWORK_LOADING',
    3: 'NETWORK_NO_SOURCE'
  })[value] || value) ?? 'UNKNOWN';
  const readyStateToString = value => (({
    0: 'HAVE_NOTHING',
    1: 'HAVE_METADATA',
    2: 'HAVE_CURRENT_DATA',
    3: 'HAVE_FUTURE_DATA',
    4: 'HAVE_ENOUGH_DATA'
  })[value] || value) ?? 'UNKNOWN';
  const mediaErrorToString = value => (({
    1: 'MEDIA_ERR_ABORTED',
    2: 'MEDIA_ERR_NETWORK',
    3: 'MEDIA_ERR_DECODE',
    4: 'MEDIA_ERR_SRC_NOT_SUPPORTED'
  })[value] || value) ?? 'UNKNOWN';
  const webGLErrorToString = value => (({
    1280: 'GL_INVALID_ENUM',
    1281: 'GL_INVALID_VALUE',
    1282: 'GL_INVALID_OPERATION',
    1285: 'GL_OUT_OF_MEMORY',
    1286: 'GL_INVALID_FRAMEBUFFER_OPERATION',
    1287: 'GL_CONTEXT_LOST_WEBGL'
  })[value] || value) ?? 'UNKNOWN';
  const VIEW_DISABLED = 'DISABLED';
  const VIEW_DETACHED = 'DETACHED';
  const VIEW_SMALL = 'SMALL';
  const VIEW_THEATER = 'THEATER';
  const VIEW_FULLSCREEN = 'FULLSCREEN';
  const VIEW_POPUP = 'POPUP';
  const watchSelectors = ['ytd-watch-flexy', 'ytd-watch-fixie', 'ytd-watch-grid'];
  let warningElem;
  let warningElemText;
  const setWarning = text => {
    if (!warningElem) {
      const elem = document.createElement('div');
      elem.style.position = 'fixed';
      elem.style.zIndex = 999999;
      elem.style.left = 0;
      elem.style.bottom = 0;
      elem.style.padding = '5px 8px';
      elem.style.background = 'rgba(0,0,0,.99)';
      elem.style.color = '#fff';
      elem.style.border = '1px solid #f80';
      elem.style.borderTopRightRadius = '3px';
      elem.style.whiteSpace = 'pre-wrap';
      elem.style.fontSize = '15px';
      elem.style.lineHeight = '18px';
      elem.style.fontFamily = 'sans-serif';
      elem.style.overflowWrap = 'anywhere';
      elem.style.overflow = 'hidden';
      warningElem = elem;
      const closeButton = document.createElement('button');
      closeButton.style.position = 'absolute';
      closeButton.style.zIndex = 2;
      closeButton.style.right = 0;
      closeButton.style.top = 0;
      closeButton.style.border = 'none';
      closeButton.style.borderBottomLeftRadius = '3px';
      closeButton.style.padding = '0px 8px';
      closeButton.style.background = '#f80';
      closeButton.style.fontWeight = 'bold';
      closeButton.style.fontFamily = 'inherit';
      closeButton.style.lineHeight = '20px';
      closeButton.style.fontSize = '22px';
      closeButton.style.color = '#000';
      closeButton.style.cursor = 'pointer';
      closeButton.textContent = 'x';
      on(closeButton, 'click', () => setWarning(''));
      elem.appendChild(closeButton);
      const titleElem = document.createElement('div');
      titleElem.style.fontWeight = 'bold';
      titleElem.style.color = '#008cff';
      titleElem.style.fontSize = '22px';
      titleElem.style.lineHeight = '28px';
      titleElem.textContent = 'Ambient light for YouTube™\n';
      elem.appendChild(titleElem);
      const textElem = document.createElement('div');
      warningElemText = textElem;
      elem.appendChild(textElem);
    }
    const elem = warningElem;
    if (text) {
      warningElemText.textContent = text;
      document.documentElement.appendChild(elem);
    } else {
      warningElemText.textContent = '';
      elem.remove();
    }
  };
  const isNetworkError = ex => (ex === null || ex === void 0 ? void 0 : ex.message) === 'Failed to fetch' || (ex === null || ex === void 0 ? void 0 : ex.message) === 'NetworkError when attempting to fetch resource.';
  const setStyleProperty = (elem, name, value, priority = '') => {
    const currentValue = elem.style.getPropertyValue(name) ?? '';
    const currentPriority = elem.style.getPropertyPriority(name) ?? '';
    if (currentValue === value && currentPriority === priority) return;
    elem.style.setProperty(name, value, priority);
  };
  const canvas2DCrashTips = `

Reload the webpage to try it again.

Possible causes:
- The memory of your GPU is fully used by another application.
- You have to many YouTube webpages visible at the same time. You GPU can only render a limit amount of ambient lights at the same time.
- You have changed a setting to a value that is incompatible with your GPU. Undo your last change and refresh the webpage. Or reset all settings with the reset button at the top right.`;
  const canvasWebGLCrashTips = `${canvas2DCrashTips}

Another possible workaround could be to turn off the "Quality" > "WebGL renderer" setting (This is an advanced setting). But if you do so, know that the legacy renderer requires more power.`;

  const getOS = () => {
    try {
      const list = [{
        match: 'window',
        name: 'Windows'
      }, {
        match: 'mac',
        name: 'Mac'
      }, {
        match: 'cros',
        name: 'Chrome+OS'
      }, {
        match: 'ubuntu',
        name: 'Ubuntu+(Linux)'
      }, {
        match: 'android',
        name: 'Android'
      }, {
        match: 'ios',
        name: 'iOS'
      }, {
        match: 'x11',
        name: 'Linux'
      }];
      const ua = globalThis.navigator.userAgent;
      const os = list.find(os => ua.toLowerCase().indexOf(os.match) >= 0);
      return os ? os.name : '';
    } catch {
      return null;
    }
  };
  const browsersUAList = [{
    ua: 'Firefox',
    name: 'Firefox'
  }, {
    ua: 'OPR',
    name: 'Opera'
  }, {
    ua: 'Edg',
    name: 'Edge'
  }, {
    ua: 'Chrome',
    name: 'Chrome'
  }];
  const getBrowser = () => {
    try {
      const ua = globalThis.navigator.userAgent;
      const browser = browsersUAList.find(browser => ua.indexOf(browser.ua) >= 0);
      return browser ? browser.name : '';
    } catch {
      return null;
    }
  };
  const getBrowserVersion = () => {
    try {
      const browserName = getBrowser();
      const browserUA = browsersUAList.find(browser => browserName === browser.name).ua;
      const ua = globalThis.navigator.userAgent;
      const matches = ua.match(`${browserUA}/([0-9.]+)`);
      return matches.length === 2 ? matches[1] : ua;
    } catch {
      return null;
    }
  };
  const getVersion = () => {
    try {
      return (chrome.runtime.getManifest() || {}).version;
    } catch {
      return null;
    }
  };
  const getFeedbackFormLink = () => 'https://github.com/Moments2505/better-visual-youtube/issues';

  const SettingsConfig = [{
    type: 'section',
    label: 'Settings',
    name: 'sectionSettingsCollapsed',
    default: true
  }, {
    name: 'advancedSettings',
    label: 'Advanced',
    type: 'checkbox',
    default: false
  }, {
    type: 'section',
    label: 'Stats',
    name: 'sectionStatsCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'showFPS',
    label: 'Framerates',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'showFrametimes',
    label: 'Frametimes graph',
    description: 'Uses: CPU power',
    questionMark: {
      title: 'The measured display framerate is not a reflection of the real performance.\nBecause the measurement uses an extra percentage of CPU usage.\nHowever, this statistic could be helpful to debug other issues.'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'showResolutions',
    label: 'Resolutions & drawtimes',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'showBarDetectionStats',
    label: 'Bar detection',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    type: 'section',
    label: 'Quality',
    name: 'sectionQualityPerformanceCollapsed',
    default: true
  }, {
    name: 'webGL',
    label: 'WebGL renderer (uses less power)',
    description: 'Changing this reloads the webpage',
    type: 'checkbox',
    default: true
  }, {
    name: 'resolution',
    label: 'Resolution',
    type: 'list',
    default: 100,
    unit: '%',
    valuePoints: (() => {
      const points = [6.25];
      while (points[points.length - 1] < 400) {
        points.push(points[points.length - 1] * 2);
      }
      return points;
    })(),
    manualinput: false
  }, {
    name: 'framerateLimit',
    label: 'Limit framerate (per second)',
    type: 'list',
    default: 60,
    min: 0,
    max: 60,
    step: 1
  }, {
    name: 'frameSync',
    label: 'Synchronization',
    questionMark: {
      title: 'How much energy will be spent on sychronising ambient light frames with video frames.\n\nDecoded framerate: Lowest CPU & GPU usage.\nMight result in dropped and delayed frames.\n\nDisplay framerate: Highest CPU & GPU usage.\nMight still result in delayed frames on high refreshrate monitors (120hz and higher) and higher than 1080p videos.\n\nVideo framerate: Lowest CPU & GPU usage.\nUses the newest browser technology to always keep the frames in sync.'
    },
    type: 'list',
    default: 2,
    min: 0,
    max: 2,
    step: 1,
    snapPoints: [{
      value: 0,
      label: 'Decoded'
    }, {
      value: 1,
      label: 'Display'
    }, {
      value: 2,
      label: 'Video'
    }],
    manualinput: false,
    advanced: true,
    experimental: true
  }, {
    name: 'energySaver',
    label: 'Save energy on static videos',
    questionMark: {
      title: 'Limits the framerate on videos with an (almost) static image\n\nStill image: 1 frame per 5 seconds\nSmall movements: 1 frame per second'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'prioritizePageLoadSpeed',
    label: 'Prioritize page load speed',
    description: 'Loads the ambient light after the page has loaded',
    type: 'checkbox',
    default: true
  }, {
    name: 'layoutPerformanceImprovements',
    label: 'YouTube responsiveness fixes',
    description: 'Improves the responsiveness of the webpage',
    questionMark: {
      title: `Some of the improvements on the /watch page include:
- Faster webpage resizing and scrolling (Most noticeable after you've loaded in more than 100 comments)
- Faster loadingtimes for comments and/or related videos
- Smoother timeline scrubbing (Most noticeable after you've loaded in more than 100 comments or with a livestream chat window open)
- Smoother livestream chat scrolling (and new messages will be appended quicker to the chat)
- Smoother playlist scrolling (Most noticeable in a playlist with more than 25 videos)
- Smoother dragging/re-ordering videos in a playlist (Most noticeable in a playlist with more than 25 videos)`
    },
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'debandingBlendMode',
    label: 'Optimize debanding for',
    questionMark: {
      title: "The normal blend mode is usefull to fix banding in dark colors on LCD's.\nBut on OLED's it's better to use the \"overlay\" blend mode to retain pure blacks."
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 1,
    step: 1,
    snapPoints: [{
      value: 0,
      label: 'LCD (normal)'
    }, {
      value: 1,
      label: 'OLED (overlay)'
    }],
    manualinput: false,
    advanced: true,
    new: true
  }, {
    type: 'section',
    label: 'Page header',
    name: 'sectionOtherPageHeaderCollapsed',
    default: true
  }, {
    name: 'headerShadowSize',
    label: 'Shadows size',
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'headerShadowOpacity',
    label: 'Shadows opacity',
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'headerImagesOpacity',
    label: 'Images opacity',
    type: 'list',
    default: 100,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'headerFillOpacity',
    label: 'Background opacity',
    description: 'Only applies when scrolled down',
    type: 'list',
    default: 100,
    min: -100,
    max: 100,
    step: 0.1,
    advanced: true
  }, {
    type: 'section',
    label: 'Page content',
    name: 'sectionOtherPageContentCollapsed',
    default: true
  }, {
    name: 'surroundingContentShadowSize',
    label: 'Shadows size',
    type: 'list',
    default: 15,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'surroundingContentShadowOpacity',
    label: 'Shadows opacity',
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'surroundingContentTextAndBtnOnly',
    label: 'Shadows on texts and buttons only',
    description: 'Decreases scrolling & video stutter',
    type: 'checkbox',
    advanced: true,
    default: true
  }, {
    name: 'surroundingContentImagesOpacity',
    label: 'Images opacity',
    type: 'list',
    default: 100,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'surroundingContentFillOpacity',
    label: 'Buttons & boxes background opacity',
    type: 'list',
    default: 10,
    min: -100,
    max: 100,
    step: 0.1
  }, {
    name: 'pageBackgroundGreyness',
    label: 'Background greyness',
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'immersiveTheaterView',
    label: 'Hide everything in theater mode',
    type: 'checkbox',
    default: false
  }, {
    name: 'relatedScrollbar',
    label: 'Related videos as scrollable list',
    description: 'Also improves scrolling through comments',
    type: 'checkbox',
    advanced: true,
    default: false
  }, {
    name: 'hideScrollbar',
    label: 'Hide scrollbar',
    type: 'checkbox',
    advanced: true,
    default: false
  }, {
    type: 'section',
    label: 'Video',
    name: 'sectionVideoResizingCollapsed',
    default: true
  }, {
    name: 'videoScale.SMALL',
    label: 'Size (in small view)',
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
    new: true
  }, {
    name: 'videoScale.THEATER',
    label: 'Size (in theater view)',
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
    new: true
  }, {
    name: 'videoScale.FULLSCREEN',
    label: 'Size (in fullscreen)',
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
    new: true
  }, {
    name: 'videoShadowSize',
    label: 'Shadow size',
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'videoShadowOpacity',
    label: 'Shadow opacity',
    type: 'list',
    default: 50,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'videoDebandingStrength',
    label: 'Debanding (noise)',
    questionMark: {
      title: 'Click for more information about debanding (noise /dithering).\nTip: Change the "Quality > Optimize debanding for" setting to "OLED" to retain pure blacks on OLED displays.',
      href: 'https://www.lifewire.com/what-is-dithering-4686105'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'videoOverlayEnabled',
    label: 'Sync video with ambient light',
    questionMark: {
      title: 'Delays the video frames according to the ambient light frametimes.\nThis makes sure that that the ambient light is never out of sync with the video,\nbut it can introduce stuttering and/or dropped frames.'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'videoOverlaySyncThreshold',
    label: 'Sync video disable threshold',
    description: 'Disable when dropping % of frames',
    type: 'list',
    default: 5,
    min: 1,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'chromiumBugVideoJitterWorkaround',
    label: 'Video jitter workaround',
    description: 'Uses: CPU & GPU power',
    questionMark: {
      title: 'Chromium has a bug that jitters the video playback when your display \nhas a higher framerate than 60Hz. This workaround prevents the jittering \nby forcing the browser to run at the framerate of your display instead. \nClick the questionmark for more information about this bug in Chromium browsers.',
      href: 'https://github.com/WesselKroos/youtube-ambilight/issues/166'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'chromiumDirectVideoOverlayWorkaround',
    label: 'Video artifacts workaround',
    description: 'This workaround must be disabled for \nNVidia RTX Virtual Super Resolution (VSR)',
    questionMark: {
      title: `This workaround can fix several artifacts/bugs,
when videos are in hardware accelerated overlays (MPO).
Examples are: random black/white squares, flickering or a squeezed video.

Click on the questionmark for more and updated information about these artifacts/bugs.`,
      href: 'https://github.com/WesselKroos/youtube-ambilight/blob/master/TROUBLESHOOT.md#3-nvidia-rtx-video-super-resolution-vsr--nvidia-rtx-video-hdr-does-not-work'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    type: 'section',
    label: 'Remove black & colored bars',
    name: 'sectionHorizontalBarsCollapsed',
    default: true
  }, {
    name: 'detectHorizontalBarSizeEnabled',
    label: 'Remove black bars',
    description: 'Uses: CPU power',
    type: 'checkbox',
    default: false,
    defaultKey: 'B'
  }, {
    name: 'detectVerticalBarSizeEnabled',
    label: 'Remove black sidebars',
    description: 'Uses: CPU power',
    type: 'checkbox',
    default: false,
    defaultKey: 'V'
  }, {
    name: 'detectColoredHorizontalBarSizeEnabled',
    label: 'Detection: Remove colored bars',
    type: 'checkbox',
    default: false
  }, {
    name: 'detectHorizontalBarSizeOffsetPercentage',
    label: 'Detection: Offset',
    type: 'list',
    default: 0,
    min: -5,
    max: 5,
    step: 0.1,
    advanced: true
  }, {
    name: 'barSizeDetectionAverageHistorySize',
    label: 'Detection: Frames average',
    questionMark: {
      title: 'The amount of video frames to detect an average bar size from. \nA lower amount of frames results in a faster detection, \nbut does also increase the amount of inaccurate detections.'
    },
    type: 'list',
    default: 4,
    min: 1,
    max: 30,
    step: 1,
    advanced: true
  }, {
    name: 'barSizeDetectionAllowedElementsPercentage',
    label: 'Detection: Certainty threshold',
    questionMark: {
      title: 'At 10% only clear bars are removed.\nA higher percentage can also remove bars with some elements.\nAnd an even higher percentage can crop to a squared element in the center.'
    },
    type: 'list',
    default: 20,
    min: 10,
    max: 90,
    step: 10
  }, {
    name: 'barSizeDetectionAllowedUnevenBarsPercentage',
    label: 'Detection: Uneven threshold',
    questionMark: {
      title: 'Higher percentages detect a more uneven bar.\nFor example: A bar is uneven when the top bar is smaller than the bottem bar.\nBut with a high percentage you also increase the risk that straight objects or lines are seen as bars.'
    },
    type: 'list',
    default: 10,
    min: 1,
    max: 50,
    step: 1,
    advanced: true,
    new: true
  }, {
    name: 'horizontalBarsClipPercentage',
    label: 'Bar size',
    type: 'list',
    default: 0,
    min: 0,
    max: 40,
    step: 0.1,
    snapPoints: [{
      value: 8.7,
      label: 8
    }, {
      value: 12.3,
      label: 12,
      flip: true
    }, {
      value: 13.5,
      label: 13
    }],
    advanced: true
  }, {
    name: 'verticalBarsClipPercentage',
    label: 'Sidebars size',
    type: 'list',
    default: 0,
    min: 0,
    max: 40,
    step: 0.1,
    advanced: true
  }, {
    name: 'horizontalBarsClipPercentageReset',
    label: 'Reset bars next video',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'detectVideoFillScaleEnabled',
    label: 'Fill video to removed bars',
    type: 'checkbox',
    default: false,
    defaultKey: 'H'
  }, {
    type: 'section',
    label: 'Filters',
    name: 'sectionImageAdjustmentCollapsed',
    default: true
  }, {
    name: 'brightness',
    label: 'Brightness',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1
  }, {
    name: 'contrast',
    label: 'Contrast',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    advanced: true
  }, {
    name: 'vibrance',
    label: 'Colors',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 0.1
  }, {
    name: 'saturation',
    label: 'Saturation',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1
  }, {
    type: 'section',
    label: 'HDR Filters',
    name: 'sectionHdrImageAdjustmentCollapsed',
    default: false,
    hdr: true
  }, {
    name: 'hdrBrightness',
    label: 'Brightness',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true
  }, {
    name: 'hdrContrast',
    label: 'Contrast',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true
  }, {
    name: 'hdrSaturation',
    label: 'Saturation',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true
  }, {
    type: 'section',
    label: 'Directions',
    name: 'sectionDirectionsCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'directionTopEnabled',
    label: 'Top',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'directionRightEnabled',
    label: 'Right',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'directionBottomEnabled',
    label: 'Bottom',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'directionLeftEnabled',
    label: 'Left',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    type: 'section',
    label: 'Ambient light',
    name: 'sectionAmbientlightCollapsed',
    default: false
  }, {
    name: 'blur2',
    label: 'Blur',
    description: 'Uses: GPU memory',
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'edge',
    label: 'Edge size',
    description: 'To better see what changes: Turn the blur to 0%',
    type: 'list',
    default: 12,
    min: 2,
    max: 50,
    step: 0.1,
    advanced: true
  }, {
    name: 'spread',
    label: 'Spread',
    description: 'Uses: GPU power',
    type: 'list',
    default: 17,
    min: 0,
    max: 400,
    step: 0.1
  }, {
    name: 'spreadFadeStart',
    label: 'Spread fade start',
    type: 'list',
    default: 15,
    min: -50,
    max: 100,
    step: 0.1,
    advanced: true
  }, {
    name: 'spreadFadeCurve',
    label: 'Spread fade curve',
    description: 'To better see what changes: Turn the blur to 0%',
    type: 'list',
    default: 35,
    min: 1,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'debandingStrength',
    label: 'Debanding (noise)',
    questionMark: {
      title: 'Click for more information about (noise /dithering).\nTip: Change the "Quality > Optimize debanding for" setting to "OLED" to retain pure blacks on OLED displays.',
      href: 'https://www.lifewire.com/what-is-dithering-4686105'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'frameFading',
    label: 'Fade in duration',
    description: 'Uses: GPU memory',
    questionMark: {
      title: 'Fading between changes in the ambient light'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 21.2,
    step: 0.02,
    manualinput: false
  }, {
    name: 'flickerReduction',
    label: 'Flicker reduction',
    questionMark: {
      title: 'Reduces flickering by limiting the speed at which brightness changes in the ambient light'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    manualinput: false,
    advanced: true
  }, {
    name: 'frameBlending',
    label: 'Smooth motion (frame blending)',
    questionMark: {
      title: 'Click for more information about Frame blending',
      href: 'https://www.youtube.com/watch?v=m_wfO4fvH8M&t=81s'
    },
    description: 'Uses: GPU power. Also works with "Sync video"',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'frameBlendingSmoothness',
    label: 'Smooth motion strength',
    type: 'list',
    default: 80,
    min: 0,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'fixedPosition',
    label: 'Fixed position',
    description: 'Ignores the scroll position of the page',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    type: 'section',
    label: 'View modes',
    name: 'sectionViewsCollapsed',
    default: false
  }, {
    name: 'enableInViews',
    label: 'Enable in layouts',
    type: 'list',
    manualinput: false,
    default: 0,
    min: 0,
    max: 5,
    step: 1,
    snapPoints: [{
      value: 0,
      label: 'All'
    }, {
      value: 1,
      label: 'Small'
    }, {
      value: 2,
      hiddenLabel: 'Small & Theater'
    }, {
      value: 3,
      label: 'Theater'
    }, {
      value: 4,
      hiddenLabel: 'Theater & Fullscreen'
    }, {
      value: 5,
      label: 'Fullscreen'
    }]
  }, {
    name: 'enableInPictureInPicture',
    label: 'Picture in picture',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'enableInEmbed',
    label: 'Embedded videos',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'enableInVRVideos',
    label: 'VR/360 videos',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    type: 'section',
    label: 'General',
    name: 'sectionGeneralCollapsed',
    default: false
  }, {
    name: 'theme',
    label: 'Appearance (theme)',
    type: 'list',
    manualinput: false,
    default: 1,
    min: -1,
    max: 1,
    step: 1,
    snapPoints: [{
      value: -1,
      label: 'Light'
    }, {
      value: 0,
      label: 'Default'
    }, {
      value: 1,
      label: 'Dark'
    }]
  }, {
    name: 'enabled',
    label: 'Enabled',
    type: 'checkbox',
    default: true,
    defaultKey: 'G'
  }];
  const WebGLOnlySettings = ['resolution', 'vibrance', 'frameFading', 'flickerReduction', 'fixedPosition', 'chromiumBugVideoJitterWorkaround'];
  let prepared = false;
  const prepareSettingsConfigOnce = () => {
    if (prepared) return;
    const settingsToRemove = [];
    for (const setting of SettingsConfig) {
      if (supportsWebGL()) {
        if (setting.name === 'resolution' && getBrowser() === 'Firefox') {
          setting.default = 50;
        }
      } else {
        if (WebGLOnlySettings.includes(setting.name)) {
          settingsToRemove.push(setting.name);
        }
        if (['webGL'].includes(setting.name)) {
          setting.default = false;
          setting.disabled = 'You have disabled WebGL in your browser.';
        }
      }
      if (setting.name === 'frameSync') {
        if (!HTMLVideoElement.prototype.requestVideoFrameCallback) {
          setting.max = 1;
          setting.default = 0;
        } else if (getBrowser() === 'Firefox') {
          setting.default = 0;
        }
      }
    }
    if (getBrowser() === 'Firefox') {
      settingsToRemove.push('enableInVRVideos');
    }
    if (!supportsColorMix()) {
      settingsToRemove.push('pageBackgroundGreyness');
    }
    for (const settingName of settingsToRemove) {
      const settingIndex = SettingsConfig.findIndex(setting => setting.name === settingName);
      SettingsConfig.splice(settingIndex, 1);
    }
    prepared = true;
  };

  class Storage {
    constructor() {
      this.onChangedListeners = [];
    }
    async set(nameOrNamesAndValues, value = undefined, throwOnUninstalled = false) {
      try {
        const multiple = typeof nameOrNamesAndValues !== 'string';
        const namesAndValues = multiple ? nameOrNamesAndValues : {
          [nameOrNamesAndValues]: value
        };
        const stack = new Error().stack;
        return await new Promise(function storageSet(resolve, reject) {
          try {
            var _chrome, _chrome$runtime;
            if (!((_chrome = chrome) !== null && _chrome !== void 0 && (_chrome$runtime = _chrome.runtime) !== null && _chrome$runtime !== void 0 && _chrome$runtime.id)) throw new Error('uninstalled');
            const setCallback = () => {
              try {
                if (chrome.runtime.lastError) throw chrome.runtime.lastError;
                resolve();
              } catch (ex) {
                var _chrome2, _chrome2$runtime;
                if (!((_chrome2 = chrome) !== null && _chrome2 !== void 0 && (_chrome2$runtime = _chrome2.runtime) !== null && _chrome2$runtime !== void 0 && _chrome2$runtime.id)) return reject(new Error('uninstalled'));
                appendErrorStack(stack, ex);
                reject(ex);
              }
            };
            if (!multiple && value === undefined) {
              chrome.storage.local.remove([nameOrNamesAndValues], setCallback);
            } else {
              chrome.storage.local.set(namesAndValues, setCallback);
            }
          } catch (ex) {
            var _chrome3, _chrome3$runtime;
            if (!((_chrome3 = chrome) !== null && _chrome3 !== void 0 && (_chrome3$runtime = _chrome3.runtime) !== null && _chrome3$runtime !== void 0 && _chrome3$runtime.id)) return reject(new Error('uninstalled'));
            appendErrorStack(stack, ex);
            reject(ex);
          }
        });
      } catch (ex) {
        var _ex$message;
        if (ex && (throwOnUninstalled || !(ex.message === 'uninstalled' || (_ex$message = ex.message) !== null && _ex$message !== void 0 && _ex$message.includes('QuotaExceededError')))) throw ex;
      }
    }
    async get(nameOrNames, throwOnUninstalled = false) {
      try {
        const multiple = typeof nameOrNames !== 'string';
        const names = multiple ? nameOrNames : [nameOrNames];
        const stack = new Error().stack;
        return await new Promise(function storageGet(resolve, reject) {
          try {
            var _chrome4, _chrome4$runtime;
            if (!((_chrome4 = chrome) !== null && _chrome4 !== void 0 && (_chrome4$runtime = _chrome4.runtime) !== null && _chrome4$runtime !== void 0 && _chrome4$runtime.id)) throw new Error('uninstalled');
            chrome.storage.local.get(names, function getCallback(result) {
              try {
                if (chrome.runtime.lastError) throw chrome.runtime.lastError;
                resolve(multiple ? result : result[nameOrNames] === undefined ? null : result[nameOrNames]);
              } catch (ex) {
                var _chrome5, _chrome5$runtime;
                if (!((_chrome5 = chrome) !== null && _chrome5 !== void 0 && (_chrome5$runtime = _chrome5.runtime) !== null && _chrome5$runtime !== void 0 && _chrome5$runtime.id)) return reject(new Error('uninstalled'));
                appendErrorStack(stack, ex);
                reject(ex);
              }
            });
          } catch (ex) {
            var _chrome6, _chrome6$runtime;
            if (!((_chrome6 = chrome) !== null && _chrome6 !== void 0 && (_chrome6$runtime = _chrome6.runtime) !== null && _chrome6$runtime !== void 0 && _chrome6$runtime.id)) return reject(new Error('uninstalled'));
            appendErrorStack(stack, ex);
            reject(ex);
          }
        });
      } catch (ex) {
        var _ex$message2;
        if (ex && (throwOnUninstalled || !(ex.message === 'uninstalled' || (_ex$message2 = ex.message) !== null && _ex$message2 !== void 0 && _ex$message2.includes('QuotaExceededError')))) throw ex;
      }
    }
    addListener(handler) {
      try {
        const wrappedHandler = wrapErrorHandler(handler, true);
        chrome.storage.local.onChanged.addListener(wrappedHandler);
        this.onChangedListeners.push({
          handler,
          wrappedHandler
        });
      } catch (ex) {
        console.warn("Failed to listen to storage changes. If any setting changes you'll have to manually refresh the page to update them.");
        console.debug(ex);
      }
    }
    removeListener(handler) {
      try {
        const entry = this.onChangedListeners.find(entry => entry.handler === handler);
        if (!entry) throw new Error('Cannot remove a storage.local.onChange listener that has never been added');
        chrome.storage.local.onChanged.removeListener(entry.wrappedHandler);
        this.onChangedListeners.splice(this.onChangedListeners.indexOf(entry), 1);
      } catch {
        console.warn("Failed to listen to storage changes. If any setting changes you'll have to manually refresh the page to update them.");
      }
    }
  }
  const storage = new Storage();
  const defaultCrashOptions = {
    video: false,
    technical: false,
    crash: false
  };

  let settings;
  const parseSettingsToSentry = newSettings => {
    settings = newSettings;
  };
  let version$1 = '';
  const setVersion = newVersion => {
    version$1 = newVersion;
  };
  let crashOptions = null;
  const setCrashOptions = newCrashOptions => {
    // Stored upstream opt-ins cannot enable telemetry in this distribution.
    crashOptions = { video: false, technical: false, crash: false };
  };
  // YLG privacy boundary: errors stay local. No client, transport, IDs or reports.
  class SentryReporter {
    static async captureException(ex) { console.error(ex); }
  }
  SentryReporter.script = globalThis.yt ? 'injected' : 'content';
  SentryReporter.overflowProtection = 0;

  class AmbientlightError extends Error {
    constructor(message, details) {
      super(message);
      this.details = details;
    }
  }

  class ErrorEvents {
    constructor() {
      this.list = [];
      this.send = (message, force) => {
        const lastEvent = this.list[this.list.length - 1];
        const lastTime = lastEvent.time;
        const firstTime = this.list[0].firstTime || this.list[0].time;
        if (!force && lastTime - firstTime < 5) {
          return;
        }
        const firstEvent = this.list.splice(0, 1);
        const details = {
          firstEvent,
          events: this.list.reverse()
        };
        this.list = [];
        SentryReporter.captureException(new AmbientlightError(message ?? 'Closed or hid the page with pending errors', details));
      };
      this.add = (type, details = {}) => {
        if (!(crashOptions !== null && crashOptions !== void 0 && crashOptions.technical)) {
          details = undefined;
        }
        const time = Math.round(performance.now()) / 1000;
        if (this.list.length) {
          const last = this.list.slice(-1)[0];
          const {
            count: lastCount,
            time: lastTime,
            firstTime,
            type: lastType,
            ...lastDetails
          } = last;
          if (lastType === type && JSON.stringify(lastDetails) === JSON.stringify(details)) {
            last.count = lastCount ? lastCount + 1 : 2;
            last.time = time;
            last.firstTime = firstTime || lastTime;
            return;
          }
        }
        let event = {
          type,
          time,
          ...details
        };
        event.time = time;
        this.list.push(event);
      };
      on(window, 'beforeunload', () => {
        if (!this.list.length) return;
        this.add('tab beforeunload');
        this.send();
      }, false);
      on(window, 'pagehide', () => {
        if (!this.list.length) return;
        this.add('tab pagehide');
      }, false);
      on(document, 'visibilitychange', () => {
        if (document.visibilityState !== 'hidden') return;
        if (!this.list.length) return;
        this.add('tab visibilitychange hidden');
        this.send();
      }, false);
    }
  }

  const getNodeSelector = elem => {
    var _elem$classList;
    if (!elem.tagName) return elem.nodeName;
    const idSelector = elem.id ? `#${elem.id}` : '';
    const classSelector = (_elem$classList = elem.classList) !== null && _elem$classList !== void 0 && _elem$classList.length ? `.${Array.from(elem.classList).sort().join('.')}` : '';
    return `${elem.tagName.toLowerCase()}${idSelector}${classSelector}`;
  };
  const getNodeTree = elem => {
    if (!elem) return [];
    const tree = [];
    tree.push(elem);
    while (elem.parentNode && elem.parentNode.tagName) {
      tree.unshift(elem.parentNode);
      elem = elem.parentNode;
    }
    return tree;
  };
  const getNodeTreeString = elem => getNodeTree(elem).map((node, i) => `${' '.repeat(i)}${getNodeSelector(node)}`).join('\n');
  const createNodeEntry = (node, level) => ({
    level,
    node,
    children: []
  });
  const nodeEntryToString = entry => {
    let lines = [`${' '.repeat(entry.level)}${getNodeSelector(entry.node)}`];
    for (const childEntry of entry.children) {
      lines.push(nodeEntryToString(childEntry));
    }
    return lines.join('\n');
  };
  const getSelectorTreeString = selector => {
    const trees = Array.from(document.querySelectorAll(selector)).map(elem => getNodeTree(elem));
    const documentTrees = [];
    for (const nodeTree of trees) {
      let documentTree;
      let previousEntry;
      for (const node of nodeTree) {
        if (!previousEntry) {
          documentTree = documentTrees.find(dt => dt.node === node);
          if (!documentTree) {
            documentTree = createNodeEntry(node, 0);
            documentTrees.push(documentTree);
          }
          previousEntry = documentTree;
          continue;
        }
        const existingEntry = previousEntry.children.find(entry => entry.node === node);
        if (existingEntry) {
          previousEntry = existingEntry;
          continue;
        }
        const entry = createNodeEntry(node, previousEntry.level + 1);
        previousEntry.children.push(entry);
        previousEntry = entry;
      }
    }
    return documentTrees.map(documentTree => documentTree ? nodeEntryToString(documentTree) : `No nodes found for selector: '${selector}'`).join('\n');
  };
  const getOtherUnknownAppElems = () => {
    var _document$body;
    return Array.from(((_document$body = document.body) === null || _document$body === void 0 ? void 0 : _document$body.children) ?? []).filter(elem => elem.tagName.endsWith('-APP') && !['YTD-APP', 'YTVP-APP', 'YTCP-APP', 'YTLR-APP', 'DAILY-COMPANION-APP'].includes(elem.tagName));
  };
  const getPageElems = () => {
    const allSelector = 'html, body, ytd-app, #content.ytd-app, ytd-watch-flexy, ytd-watch-fixie, ytd-watch-grid, #player-container, ytd-player, #container.ytd-player, .html5-video-player, .html5-video-container, video, .video-stream, .html5-main-video';
    const otherAppElems = getOtherUnknownAppElems();
    return {
      counts: allSelector.split(',').reduce((counts, selector) => {
        selector = selector.trim();
        counts[selector] = document.querySelectorAll(selector).length;
        return counts;
      }, {}),
      otherApps: otherAppElems.map(elem => elem.tagName),
      otherAppsTree: otherAppElems.length > 0 ? getSelectorTreeString(otherAppElems.map(elem => elem.tagName).join(',')) : undefined,
      ΩTree: getSelectorTreeString(allSelector)
    };
  };

  const workerFromCode = async func => {
    class FallbackWorker {
      constructor(fn) {
        this.isFallbackWorker = true;
        this.onerror = error => { console.error(error); };
        this.postMessage = data => {
          try { this.globalScope.onmessage({ data }); }
          catch (error) { this.onerror(error); }
        };
        const globalScope = this.globalScope = {
          postMessage: data => { if (this.onmessage) this.onmessage({ data }); },
          onmessage: () => console.error('onmessage not implemented'),
          isFallbackWorker: true
        };
        fn.bind(globalScope)();
      }
    }
    return new FallbackWorker(func);
  };

  const workerCode$1 = function () {
    const DETECT_SIZE = 128;
    const SCANLINES = 11;
    class ImageHelper {
      constructor() {
        this.imageData = void 0;
        this.channels = 4;
      }
      get width() {
        var _this$imageData;
        return ((_this$imageData = this.imageData) === null || _this$imageData === void 0 ? void 0 : _this$imageData.width) ?? 0;
      }
      get height() {
        var _this$imageData2;
        return ((_this$imageData2 = this.imageData) === null || _this$imageData2 === void 0 ? void 0 : _this$imageData2.height) ?? 0;
      }
      getDataOffset(x, y) {
        return (y * this.width + x) * this.channels;
      }
      getPixel(x, y, data, dataOffset, alpha = true) {
        var _this$imageData3, _this$imageData3$data;
        let returnValue = !data;
        if (returnValue) data = new Uint8Array(4);
        if (!dataOffset) dataOffset = 0;
        const w = this.width;
        const h = this.height;
        if (x < 0 || y < 0 || x >= w || y >= h) {
          data[dataOffset + 0] = 0;
          data[dataOffset + 1] = 0;
          data[dataOffset + 2] = 0;
          if (alpha) data[dataOffset + 3] = 0;
          if (returnValue) return data;
          return;
        }
        const offset = (y * w + x) * this.channels;
        const buf = (_this$imageData3 = this.imageData) === null || _this$imageData3 === void 0 ? void 0 : (_this$imageData3$data = _this$imageData3.data) === null || _this$imageData3$data === void 0 ? void 0 : _this$imageData3$data;
        if (!buf || offset + 3 >= buf.length) {
          data[dataOffset + 0] = 0;
          data[dataOffset + 1] = 0;
          data[dataOffset + 2] = 0;
          if (alpha) data[dataOffset + 3] = 0;
        } else {
          data[dataOffset + 0] = buf[offset];
          data[dataOffset + 1] = buf[offset + 1];
          data[dataOffset + 2] = buf[offset + 2];
          if (alpha) data[dataOffset + 3] = buf[offset + 3];
        }
        if (returnValue) return data;
      }
    }
    let catchedWorkerCreationError = false;
    let canvas;
    let canvasIsCreatedInWorker = false;
    let ctx;
    let globalRunId = 0;
    let globalXOffsetIndex = 0;
    let image = new ImageHelper();
    const postError = ex => {
      if (!catchedWorkerCreationError) {
        catchedWorkerCreationError = true;
        this.postMessage({
          id: -1,
          error: ex
        });
      }
    };
    const isBlackBarColor = (r, g, b) => {
      const sum = r + g + b;
      const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
      const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
      return sum <= 54 && maxC <= 22 && (maxC - minC) <= 8;
    };
    const isPixelInBar = (r, g, b, barColor, detectColored) => {
      const dr = Math.abs(r - barColor[0]);
      const dg = Math.abs(g - barColor[1]);
      const db = Math.abs(b - barColor[2]);
      if (!detectColored) {
        const barSum = barColor[0] + barColor[1] + barColor[2];
        const barMax = Math.max(barColor[0], barColor[1], barColor[2]);
        const sum = r + g + b;
        const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
        const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
        return dr <= 12 && dg <= 12 && db <= 12 && sum <= Math.max(45, barSum + 24) && maxC <= Math.max(24, barMax + 10) && (maxC - minC) <= 12;
      }
      const hueDev = dr + dg + db;
      const brightDev = Math.abs((r + g + b) - (barColor[0] + barColor[1] + barColor[2]));
      const barSum = barColor[0] + barColor[1] + barColor[2];
      if (barSum > 500) return hueDev <= 32 && brightDev <= 64 && hueDev + brightDev <= 86;
      if (barSum > 20) return hueDev <= 22 && brightDev <= 22 && hueDev + brightDev <= 36;
      return hueDev <= 22 && brightDev <= 16 && hueDev + brightDev <= 32;
    };
    const isStrongBreakPixel = (r, g, b, barColor, detectColored) => {
      const dr = Math.abs(r - barColor[0]);
      const dg = Math.abs(g - barColor[1]);
      const db = Math.abs(b - barColor[2]);
      if (!detectColored) {
        const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
        const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
        return (r + g + b) > 78 || maxC > 30 || (maxC - minC) > 14 || dr > 22 || dg > 22 || db > 22;
      }
      return (dr + dg + db) > 48;
    };
    const readRGB = (yAxis, crossPos, axisPos, out) => {
      if (yAxis === 'height') image.getPixel(crossPos, axisPos, out, 0, false);
      else image.getPixel(axisPos, crossPos, out, 0, false);
    };
    const sampleBuf = new Uint8Array(4);
    const getSideEdgeColor = (yAxis, isEnd, crossMin, crossMax, detectColored) => {
      const axisLen = image[yAxis];
      const rows = axisLen >= 192 ? (isEnd ? [axisLen - 5, axisLen - 3] : [2, 4]) : (isEnd ? [axisLen - 3, axisLen - 2] : [1, 2]);
      const samples = [];
      const span = Math.max(1, crossMax - crossMin);
      const step = Math.max(1, Math.floor(span / 24));
      for (let ri = 0; ri < rows.length; ri++) {
        const ay = Math.max(0, Math.min(axisLen - 1, rows[ri]));
        for (let cx = crossMin; cx <= crossMax; cx += step) {
          readRGB(yAxis, cx, ay, sampleBuf);
          samples.push([sampleBuf[0], sampleBuf[1], sampleBuf[2], sampleBuf[0] + sampleBuf[1] + sampleBuf[2]]);
        }
      }
      if (!samples.length) return [0, 0, 0];
      samples.sort((a, b) => a[3] - b[3]);
      // Use the lower 60% darkest cluster for black bars (immune to corner logos/tickers), or central 50% for colored bars.
      const startIdx = detectColored ? Math.floor(samples.length * 0.25) : 0;
      const endIdx = Math.max(startIdx + 1, Math.floor(samples.length * (detectColored ? 0.75 : 0.6)));
      let sr = 0, sg = 0, sb = 0;
      for (let i = startIdx; i < endIdx; i++) {
        sr += samples[i][0];
        sg += samples[i][1];
        sb += samples[i][2];
      }
      const n = endIdx - startIdx;
      return [Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)];
    };
    const scanSide = (yAxis, isEnd, crossMin, crossMax, detectColored, xOffset, offsetPercentage) => {
      const axisLen = image[yAxis];
      const ignoreEdge = axisLen >= 192 ? 2 : 1;
      const maxDepth = Math.floor(axisLen * 0.42);
      const minRawPx = Math.max(2, Math.round(axisLen * 0.015));
      const sideColor = getSideEdgeColor(yAxis, isEnd, crossMin, crossMax, detectColored);
      if (!detectColored && !isBlackBarColor(sideColor[0], sideColor[1], sideColor[2])) {
        return { pct: 0, depthPx: 0, clusterCount: 0, shallowCount: 0, flatRatio: 0, avgContrast: 0, edges: [], color: sideColor, brightEdge: true, inconclusive: false };
      }
      const span = crossMax - crossMin;
      if (span < 8) {
        return { pct: 0, depthPx: 0, clusterCount: 0, shallowCount: 0, flatRatio: 0, avgContrast: 0, edges: [], color: sideColor, brightEdge: false, inconclusive: true };
      }
      const margin = Math.max(2, Math.floor(span * 0.04));
      const usableMin = crossMin + margin;
      const usableMax = Math.max(usableMin, crossMax - margin);
      const stepX = (usableMax - usableMin) / (SCANLINES - 1);
      const jitter = Math.round((xOffset - 0.5) * Math.min(4, stepX * 0.35));
      const linesX = new Uint16Array(SCANLINES);
      for (let i = 0; i < SCANLINES; i++) {
        linesX[i] = Math.max(crossMin, Math.min(crossMax, Math.round(usableMin + i * stepX + jitter)));
      }
      const scanResults = [];
      const edges = [];
      const nextBuf = new Uint8Array(4);
      let brightEdgeCount = 0;
      for (let i = 0; i < SCANLINES; i++) {
        const cx = linesX[i];
        let foundDepth = maxDepth;
        let hitMax = true;
        let contrast = 0;
        for (let d = ignoreEdge; d < maxDepth; d++) {
          const pos = isEnd ? (axisLen - 1 - d) : d;
          readRGB(yAxis, cx, pos, sampleBuf);
          if (!isPixelInBar(sampleBuf[0], sampleBuf[1], sampleBuf[2], sideColor, detectColored)) {
            let confirmed = isStrongBreakPixel(sampleBuf[0], sampleBuf[1], sampleBuf[2], sideColor, detectColored);
            if (!confirmed && d + 1 < maxDepth) {
              const nextPos = isEnd ? (axisLen - 2 - d) : (d + 1);
              readRGB(yAxis, cx, nextPos, nextBuf);
              confirmed = !isPixelInBar(nextBuf[0], nextBuf[1], nextBuf[2], sideColor, detectColored);
            }
            if (confirmed) {
              foundDepth = d;
              hitMax = false;
              // Measure contrast jump over the next 4 pixels into the active picture
              let diffSum = 0;
              let diffN = 0;
              for (let k = 1; k <= 4 && (d + k) < axisLen - 1; k++) {
                const probePos = isEnd ? (axisLen - 1 - (d + k)) : (d + k);
                readRGB(yAxis, cx, probePos, nextBuf);
                diffSum += Math.abs(nextBuf[0] - sideColor[0]) + Math.abs(nextBuf[1] - sideColor[1]) + Math.abs(nextBuf[2] - sideColor[2]);
                diffN++;
              }
              contrast = diffN ? Math.min(1, (diffSum / diffN) / 180) : 0;
              break;
            }
          }
        }
        if (!hitMax && foundDepth <= ignoreEdge + 1) brightEdgeCount++;
        scanResults.push({ cx, depth: foundDepth, hitMax, contrast });
        edges.push({ xIndex: cx, yIndex: hitMax ? 0 : foundDepth, certainty: hitMax ? 0 : Math.max(0.2, contrast), deviates: hitMax });
      }
      if (brightEdgeCount >= Math.ceil(SCANLINES * 0.55)) {
        return { pct: 0, depthPx: 0, clusterCount: 0, shallowCount: brightEdgeCount, flatRatio: 0, avgContrast: 0, edges, color: sideColor, brightEdge: true, inconclusive: false };
      }
      const bounded = scanResults.filter(r => !r.hitMax && r.depth >= minRawPx);
      const anyBounded = scanResults.filter(r => !r.hitMax);
      if (anyBounded.length === 0) {
        return { pct: 0, depthPx: 0, clusterCount: 0, shallowCount: 0, flatRatio: 1, avgContrast: 0, edges, color: sideColor, brightEdge: false, inconclusive: true };
      }
      if (bounded.length < 4) {
        return { pct: 0, depthPx: 0, clusterCount: bounded.length, shallowCount: anyBounded.length - bounded.length, flatRatio: 0, avgContrast: 0, edges, color: sideColor, brightEdge: brightEdgeCount >= 3, inconclusive: brightEdgeCount < 3 };
      }
      const clusterTol = Math.max(2, Math.round(axisLen * 0.012));
      let best = null;
      for (let i = 0; i < bounded.length; i++) {
        const d = bounded[i].depth;
        let clusterCount = 0;
        let depthSum = 0;
        let contrastSum = 0;
        let shallowCount = 0;
        for (let j = 0; j < anyBounded.length; j++) {
          const other = anyBounded[j];
          if (Math.abs(other.depth - d) <= clusterTol) {
            clusterCount++;
            depthSum += other.depth;
            contrastSum += other.contrast;
          } else if (other.depth < d - clusterTol) {
            shallowCount++;
          }
        }
        // Protect wide burned-in subtitles/captions (2+ shallow scanlines) while tolerating at most 1 tiny corner logo.
        if (shallowCount > 1) continue;
        if (clusterCount < 5) continue;
        const avgDepth = depthSum / clusterCount;
        const avgContrast = contrastSum / clusterCount;
        if (!best || clusterCount > best.clusterCount || (clusterCount === best.clusterCount && avgDepth < best.avgDepth)) {
          best = { avgDepth, clusterCount, shallowCount, avgContrast };
        }
      }
      if (!best) {
        // Wide shallow element (e.g., subtitle inside bar): check if clean flat strip exists strictly BEFORE the shallowest obstacle.
        const minObs = Math.min(...anyBounded.map(r => r.depth));
        if (minObs >= Math.max(minRawPx, Math.round(axisLen * 0.03))) {
          let shallowCluster = 0;
          let contrastSum = 0;
          for (let j = 0; j < anyBounded.length; j++) {
            if (Math.abs(anyBounded[j].depth - minObs) <= clusterTol) {
              shallowCluster++;
              contrastSum += anyBounded[j].contrast;
            }
          }
          if (shallowCluster >= 4) {
            best = { avgDepth: Math.max(0, minObs - 1), clusterCount: shallowCluster, shallowCount: 0, avgContrast: contrastSum / shallowCluster, obstacleGuarded: true };
          }
        }
      }
      if (!best || best.avgContrast < 0.08) {
        return { pct: 0, depthPx: 0, clusterCount: 0, shallowCount: 0, flatRatio: 0, avgContrast: 0, edges, color: sideColor, brightEdge: false, inconclusive: false };
      }
      // Verify the detected bar strip [ignoreEdge .. bestDepth - 2] is genuinely uniform dark across all scanlines
      const checkEnd = Math.max(ignoreEdge + 1, Math.floor(best.avgDepth) - 1);
      const stepD = Math.max(1, Math.floor((checkEnd - ignoreEdge) / 14));
      let barPixels = 0;
      let totalPixels = 0;
      for (let i = 0; i < SCANLINES; i++) {
        const cx = linesX[i];
        for (let d = ignoreEdge; d < checkEnd; d += stepD) {
          const pos = isEnd ? (axisLen - 1 - d) : d;
          readRGB(yAxis, cx, pos, sampleBuf);
          if (isPixelInBar(sampleBuf[0], sampleBuf[1], sampleBuf[2], sideColor, detectColored)) barPixels++;
          totalPixels++;
        }
      }
      const flatRatio = totalPixels ? (barPixels / totalPixels) : 1;
      if (flatRatio < 0.88) {
        return { pct: 0, depthPx: 0, clusterCount: best.clusterCount, shallowCount: best.shallowCount, flatRatio, avgContrast: best.avgContrast, edges, color: sideColor, brightEdge: false, inconclusive: false };
      }
      // Mark edges cleanly for stats compatibility
      for (let i = 0; i < edges.length; i++) {
        edges[i].deviates = scanResults[i].hitMax || Math.abs(scanResults[i].depth - best.avgDepth) > clusterTol;
      }
      const seamOffset = (best.shallowCount === 0 && !best.obstacleGuarded) ? 0.25 : 0;
      let pct = Math.round(((best.avgDepth / axisLen) * 100 + seamOffset + (offsetPercentage || 0)) * 100) / 100;
      pct = Math.max(0, Math.min(40, pct));
      return {
        pct,
        depthPx: Math.round(best.avgDepth),
        clusterCount: best.clusterCount,
        shallowCount: best.shallowCount,
        flatRatio,
        avgContrast: best.avgContrast,
        edges,
        color: sideColor,
        brightEdge: false,
        inconclusive: false
      };
    };
    const combineAxisSides = (startSide, endSide) => {
      if (startSide.inconclusive && endSide.inconclusive) {
        return {
          percentage: undefined,
          topPercentage: undefined,
          bottomPercentage: undefined,
          certainty: 0,
          topEdges: startSide.edges,
          bottomEdges: endSide.edges,
          color: startSide.color
        };
      }
      let sPct = startSide.pct || 0;
      let ePct = endSide.pct || 0;
      // Single-sided or strongly asymmetric bar requires stricter edge support + flatness to reject dark floors/skies
      const asymmetric = Math.abs(sPct - ePct) > 1.5;
      if (asymmetric) {
        if (sPct > 0 && (sPct < 3.5 || startSide.clusterCount < 5 || startSide.flatRatio < 0.92 || (ePct === 0 && (startSide.clusterCount < 7 || startSide.shallowCount > 0 || startSide.flatRatio < 0.95)))) {
          sPct = 0;
        }
        if (ePct > 0 && (ePct < 3.5 || endSide.clusterCount < 5 || endSide.flatRatio < 0.92 || (sPct === 0 && (endSide.clusterCount < 7 || endSide.shallowCount > 0 || endSide.flatRatio < 0.95)))) {
          ePct = 0;
        }
      }
      if (sPct + ePct >= 78) {
        return {
          percentage: undefined,
          topPercentage: undefined,
          bottomPercentage: undefined,
          certainty: 0,
          topEdges: startSide.edges,
          bottomEdges: endSide.edges,
          color: startSide.color
        };
      }
      if (sPct > 0 && ePct > 0 && Math.abs(sPct - ePct) <= 1.2) {
        const sym = Math.round(((sPct + ePct) / 2) * 100) / 100;
        sPct = sym;
        ePct = sym;
      }
      const avgPct = Math.round(((sPct + ePct) / 2) * 100) / 100;
      const color = sPct >= ePct ? startSide.color : endSide.color;
      return {
        percentage: avgPct,
        topPercentage: sPct,
        bottomPercentage: ePct,
        certainty: (sPct > 0 || ePct > 0) ? 1 : (startSide.brightEdge || endSide.brightEdge ? 1 : 0.8),
        topEdges: startSide.edges,
        bottomEdges: endSide.edges,
        color
      };
    };
    const hasVisibleInterior = (leftPx, rightPx, topPx, bottomPx, barColor, detectColored) => {
      const x0 = Math.max(0, leftPx);
      const x1 = Math.min(image.width - 1, image.width - 1 - rightPx);
      const y0 = Math.max(0, topPx);
      const y1 = Math.min(image.height - 1, image.height - 1 - bottomPx);
      if (x1 - x0 < 6 || y1 - y0 < 6) return false;
      let lit = 0;
      for (let gy = 1; gy <= 5; gy++) {
        const py = Math.round(y0 + ((y1 - y0) * gy) / 6);
        for (let gx = 1; gx <= 5; gx++) {
          const px = Math.round(x0 + ((x1 - x0) * gx) / 6);
          image.getPixel(px, py, sampleBuf, 0, false);
          if (!isPixelInBar(sampleBuf[0], sampleBuf[1], sampleBuf[2], barColor, detectColored)) lit++;
        }
      }
      return lit >= 3;
    };
    try {
      const createContext = () => {
        ctx = canvas.getContext('2d', {
          desynchronized: true,
          willReadFrequently: true
        });
        ctx.imageSmoothingEnabled = false;
      };
      const createCanvas = (width, height) => {
        canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(width, height) : new SafeOffscreenCanvas(width, height);
        if (canvas.addEventListener) {
          canvas.addEventListener('contextlost', () => {
            try {
              canvas.width = 1;
              canvas.height = 1;
            } catch (ex) {
              postError(ex);
            }
          });
          canvas.addEventListener('contextrestored', () => {
            try {
              canvas.width = 1;
              canvas.height = 1;
            } catch (ex) {
              postError(ex);
            }
          });
        }
        canvasIsCreatedInWorker = true;
        createContext();
      };
      this.onmessage = async e => {
        if (e.data === false) {
          this.postMessage(false);
          return;
        }
        const id = e.data.id;
        globalRunId = id;
        try {
          if (e.data.type === 'cancellation') {
            globalXOffsetIndex = 0;
            return;
          }
          if (e.data.type === 'clear') {
            globalXOffsetIndex = 0;
            if (canvas && canvasIsCreatedInWorker && canvas.width !== 1 && canvas.height !== 1) createCanvas(1, 1);
            return;
          }
          const {
            detectColored,
            detectHorizontal,
            detectVertical,
            offsetPercentage,
            canvasInfo,
            xOffsetSize
          } = e.data;
          if (canvasInfo.bitmap) {
            const bitmap = canvasInfo.bitmap;
            try {
              if (!canvas) {
                createCanvas(DETECT_SIZE, DETECT_SIZE);
              } else if (canvas.width !== DETECT_SIZE || canvas.height !== DETECT_SIZE) {
                canvas.width = DETECT_SIZE;
                canvas.height = DETECT_SIZE;
                createContext();
              }
              ctx.drawImage(bitmap, 0, 0, DETECT_SIZE, DETECT_SIZE);
            } finally {
              if (bitmap.close) bitmap.close();
            }
          } else {
            canvas = canvasInfo.canvas;
            canvasIsCreatedInWorker = false;
            ctx = canvasInfo.ctx;
          }
          const imgW = canvas.width || DETECT_SIZE;
          const imgH = canvas.height || DETECT_SIZE;
          image.imageData = ctx.getImageData(0, 0, imgW, imgH);
          globalXOffsetIndex++;
          if (globalXOffsetIndex >= xOffsetSize) globalXOffsetIndex = 0;
          const xOffset = xOffsetSize <= 1 ? 0.5 : xOffsetSize === 2 ? globalXOffsetIndex : (Math.ceil(globalXOffsetIndex / 2) + globalXOffsetIndex % 2) / (xOffsetSize - 1);

          // Single-pass by default (4 side scans instead of 8); only re-scan horizontal if vertical pillarboxes exist
          let hTop = null, hBot = null, vLeft = null, vRight = null;
          let horizontalBarSizeInfo;
          let verticalBarSizeInfo;
          if (detectHorizontal) {
            hTop = scanSide('height', false, 0, imgW - 1, detectColored, xOffset, offsetPercentage);
            hBot = scanSide('height', true, 0, imgW - 1, detectColored, xOffset, offsetPercentage);
            horizontalBarSizeInfo = combineAxisSides(hTop, hBot);
          }
          if (detectVertical) {
            const topClip = (horizontalBarSizeInfo && horizontalBarSizeInfo.topPercentage > 0 && hTop) ? hTop.depthPx : 0;
            const botClip = (horizontalBarSizeInfo && horizontalBarSizeInfo.bottomPercentage > 0 && hBot) ? hBot.depthPx : 0;
            const vy0 = topClip > 0 ? Math.min(imgH - 12, topClip + 3) : 0;
            const vy1 = botClip > 0 ? Math.max(vy0 + 10, imgH - 1 - botClip - 3) : (imgH - 1);
            vLeft = scanSide('width', false, vy0, vy1, detectColored, xOffset, offsetPercentage);
            vRight = scanSide('width', true, vy0, vy1, detectColored, xOffset, offsetPercentage);
            verticalBarSizeInfo = combineAxisSides(vLeft, vRight);
          }
          if (detectHorizontal && detectVertical && ((vLeft && vLeft.pct > 0) || (vRight && vRight.pct > 0))) {
            const leftClip = (vLeft && vLeft.pct > 0) ? vLeft.depthPx : 0;
            const rightClip = (vRight && vRight.pct > 0) ? vRight.depthPx : 0;
            const hx0 = leftClip > 0 ? Math.min(imgW - 12, leftClip + 3) : 0;
            const hx1 = rightClip > 0 ? Math.max(hx0 + 10, imgW - 1 - rightClip - 3) : (imgW - 1);
            hTop = scanSide('height', false, hx0, hx1, detectColored, xOffset, offsetPercentage);
            hBot = scanSide('height', true, hx0, hx1, detectColored, xOffset, offsetPercentage);
            horizontalBarSizeInfo = combineAxisSides(hTop, hBot);
          }

          // Reject all-dark fade-to-black frames as inconclusive (never poison history with 0 or false-crop)
          const leftPx = (verticalBarSizeInfo && verticalBarSizeInfo.topPercentage > 0 && vLeft) ? vLeft.depthPx : 0;
          const rightPx = (verticalBarSizeInfo && verticalBarSizeInfo.bottomPercentage > 0 && vRight) ? vRight.depthPx : 0;
          const topPx = (horizontalBarSizeInfo && horizontalBarSizeInfo.topPercentage > 0 && hTop) ? hTop.depthPx : 0;
          const bottomPx = (horizontalBarSizeInfo && horizontalBarSizeInfo.bottomPercentage > 0 && hBot) ? hBot.depthPx : 0;
          const refColor = (horizontalBarSizeInfo && horizontalBarSizeInfo.color) || (verticalBarSizeInfo && verticalBarSizeInfo.color) || [0, 0, 0];
          const anyBarDetected = (horizontalBarSizeInfo && horizontalBarSizeInfo.percentage > 0) || (verticalBarSizeInfo && verticalBarSizeInfo.percentage > 0);
          if (anyBarDetected && !hasVisibleInterior(leftPx, rightPx, topPx, bottomPx, refColor, detectColored)) {
            if (horizontalBarSizeInfo) {
              horizontalBarSizeInfo.percentage = undefined;
              horizontalBarSizeInfo.topPercentage = undefined;
              horizontalBarSizeInfo.bottomPercentage = undefined;
              horizontalBarSizeInfo.certainty = 0;
            }
            if (verticalBarSizeInfo) {
              verticalBarSizeInfo.percentage = undefined;
              verticalBarSizeInfo.topPercentage = undefined;
              verticalBarSizeInfo.bottomPercentage = undefined;
              verticalBarSizeInfo.certainty = 0;
            }
          }

          if (id !== globalRunId) {
            return;
          }
          // Single Frame Bus: compute strided interior RGB on worker thread while imageData is already in CPU RAM.
          let frameColor = null;
          try {
            const buf = image && image.imageData && image.imageData.data;
            if (buf && imgW > 0 && imgH > 0) {
              const x0 = Math.min(imgW - 1, Math.max(0, leftPx));
              const x1 = Math.max(x0 + 1, imgW - Math.max(0, rightPx));
              const y0 = Math.min(imgH - 1, Math.max(0, topPx));
              const y1 = Math.max(y0 + 1, imgH - Math.max(0, bottomPx));
              const sx = Math.max(1, ((x1 - x0) / 12) | 0);
              const sy = Math.max(1, ((y1 - y0) / 12) | 0);
              let sr = 0, sg = 0, sb = 0, sn = 0, lr = 0, lg = 0, lb = 0, ln = 0;
              for (let py = y0; py < y1; py += sy) {
                const rowOff = py * imgW;
                for (let px = x0; px < x1; px += sx) {
                  const off = (rowOff + px) << 2;
                  if (buf[off + 3] < 8) continue;
                  const pr = buf[off], pg = buf[off + 1], pb = buf[off + 2];
                  sr += pr; sg += pg; sb += pb; sn++;
                  if (pr + pg + pb > 54 || pr > 22 || pg > 22 || pb > 22) {
                    lr += pr; lg += pg; lb += pb; ln++;
                  }
                }
              }
              if (sn > 0) {
                const useLit = ln >= Math.max(4, Math.floor(sn * 0.15));
                const denom = useLit ? ln : sn;
                frameColor = {
                  r: Math.round((useLit ? lr : sr) / denom),
                  g: Math.round((useLit ? lg : sg) / denom),
                  b: Math.round((useLit ? lb : sb) / denom)
                };
              }
            }
          } catch (_) {}
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          this.postMessage({
            id,
            horizontalBarSizeInfo,
            verticalBarSizeInfo,
            frameColor
          });
        } catch (ex) {
          if (id === globalRunId) {
            var _ctx, _ctx$clearRect, _canvas, _canvas2;
            (_ctx = ctx) === null || _ctx === void 0 ? void 0 : (_ctx$clearRect = _ctx.clearRect) === null || _ctx$clearRect === void 0 ? void 0 : _ctx$clearRect.call(_ctx, 0, 0, ((_canvas = canvas) === null || _canvas === void 0 ? void 0 : _canvas.width) ?? 0, ((_canvas2 = canvas) === null || _canvas2 === void 0 ? void 0 : _canvas2.height) ?? 0);
          }
          this.postMessage({
            id,
            error: ex
          });
        }
      };
    } catch (ex) {
      postError(ex);
    }
  };
  class BarDetection {
    constructor(ambientlight) {
      this.worker = void 0;
      this.runId = 0;
      this.canvas = void 0;
      this.ctx = void 0;
      this.catchedDetectBarSizeError = false;
      this.warmupRuns = 0;
      this.stableRuns = 0;
      this.changes = [];
      this.history = {
        horizontal: [],
        vertical: [],
        top: [],
        bottom: [],
        left: [],
        right: []
      };
      this.current = {
        horizontal: undefined,
        vertical: undefined,
        top: undefined,
        bottom: undefined,
        left: undefined,
        right: undefined
      };
      this.reset = () => {
        this.clear();
        this.history = {
          horizontal: [],
          vertical: [],
          top: [],
          bottom: [],
          left: [],
          right: []
        };
        this.current = {
          horizontal: undefined,
          vertical: undefined,
          top: undefined,
          bottom: undefined,
          left: undefined,
          right: undefined
        };
        this.warmupRuns = 0;
        this.stableRuns = 0;
        this.changes = [];
      };
      this.clear = () => {
        this.runId++;
        if (this.worker) {
          this.worker.postMessage({
            id: this.runId,
            type: 'clear'
          });
        }
        this.running = false;
        if (this.timeout) {
          clearTimeout(this.timeout);
          this.timeout = undefined;
        }
      };
      this.cancel = () => {
        this.runId++;
        if (this.worker) {
          this.worker.postMessage({
            id: this.runId,
            type: 'cancellation'
          });
        }
        this.running = false;
        if (this.timeout) {
          clearTimeout(this.timeout);
          this.timeout = undefined;
        }
      };
      this.detect = async (buffer, detectColored, offsetPercentage, detectHorizontal, currentHorizontalPercentage, detectVertical, currentVerticalPercentage, ratio, allowedToTransfer, averageHistorySize, allowedAnomaliesPercentage, allowedUnevenBarsPercentage, callback) => {
        if (this.running) {
          return;
        }
        this.runId++;
        const runId = this.runId;
        this.running = true;
        if (!this.worker) {
          this.worker = await workerFromCode(workerCode$1);
          const stack = new Error().stack;
          this.worker.onmessage = e => {
            if (this.onWorkerMessageListener) {
              return this.onWorkerMessageListener(e);
            }
            if (e.data.id !== -1) {
              return;
            }
            if (e.data.error) {
              appendErrorStack(stack, e.data.error);
              SentryReporter.captureException(e.data.error);
            }
          };
          this.worker.onerror = err => {
            if (!(err instanceof Error)) {
              const details = err;
              err = new Error(`bar-detection-worker.js: ${err.message ?? 'Unknown error'}`);
              err.details = details;
            }
            if (this.onWorkerRejectListener) {
              return this.onWorkerRejectListener(err);
            }
            SentryReporter.captureException(err);
          };
        }
        if (this.history.horizontal.length === 0) currentHorizontalPercentage = undefined;
        if (this.history.vertical.length === 0) currentVerticalPercentage = undefined;
        requestIdleCallback(async function detectIdleCallback() {
          await this.idleHandler(runId, buffer, detectColored, offsetPercentage, detectHorizontal, currentHorizontalPercentage, detectVertical, currentVerticalPercentage, ratio, allowedToTransfer, averageHistorySize, allowedAnomaliesPercentage, allowedUnevenBarsPercentage, callback);
        }.bind(this), {
          timeout: 250
        }, true);
      };
      this.maxDivergencePercentage = 0.75;
      this.groupByPercentage = 0.75;
      this.idleHandler = async (runId, buffer, detectColored, offsetPercentage, detectHorizontal, currentHorizontalPercentage, detectVertical, currentVerticalPercentage, ratio, allowedToTransfer, averageHistorySize, allowedAnomaliesPercentage, allowedUnevenBarsPercentage, callback) => {
        if (this.runId !== runId) return;
        let canvasInfo;
        let bufferCtx;
        try {
          const start = performance.now();
          if (this.worker.isFallbackWorker || !allowedToTransfer || !buffer.transferToImageBitmap || !buffer.getContext) {
            if (typeof createImageBitmap === 'function') {
              try {
                const bitmap = await createImageBitmap(buffer, {
                  resizeWidth: 128,
                  resizeHeight: 128,
                  resizeQuality: 'low'
                });
                if (bitmap) {
                  canvasInfo = {
                    bitmap
                  };
                }
              } catch (_bitmapErr) {}
            }
            if (!canvasInfo) {
              var _this$ctx;
              if (!this.canvas) {
                this.canvas = new SafeOffscreenCanvas(128, 128);
                this.ctx = undefined;
              }
              if (!this.ctx || (_this$ctx = this.ctx) !== null && _this$ctx !== void 0 && _this$ctx.isContextLost && this.ctx.isContextLost()) {
                this.ctx = this.canvas.getContext('2d', {
                  desynchronized: true,
                  willReadFrequently: true
                });
                this.ctx.imageSmoothingEnabled = true;
              }
              this.ctx.drawImage(buffer, 0, 0, this.canvas.width, this.canvas.height);
              canvasInfo = this.worker.isFallbackWorker || !this.canvas.transferToImageBitmap ? {
                canvas: this.canvas,
                ctx: this.ctx
              } : {
                bitmap: this.canvas.transferToImageBitmap()
              };
            }
          } else {
            bufferCtx = buffer.getContext('2d');
            if (bufferCtx instanceof Promise) bufferCtx = await bufferCtx;
            if (bufferCtx && (!bufferCtx.isContextLost || !bufferCtx.isContextLost())) {
              canvasInfo = {
                bitmap: buffer.transferToImageBitmap()
              };
            }
          }
          if (this.runId !== runId) {
            var _canvasInfo;
            if ((_canvasInfo = canvasInfo) !== null && _canvasInfo !== void 0 && _canvasInfo.bitmap) {
              canvasInfo.bitmap.close();
            }
            return;
          }
          if (!canvasInfo) {
            this.running = false;
            return;
          }
          this.ambientlight.stats.updateBarDetectionImage(canvasInfo.bitmap ?? canvasInfo.canvas);
          const stack = new Error().stack;
          const onMessagePromise = new Promise(function onMessagePromise(resolve, reject) {
            this.onWorkerRejectListener = err => reject(err);
            this.onWorkerMessageListener = async e => {
              try {
                if (e.data.id !== this.runId) {
                  resolve();
                  return;
                }
                if (e.data.error) {
                  var _error$stack;
                  const error = e.data.error;
                  error.stack = (_error$stack = error.stack) === null || _error$stack === void 0 ? void 0 : _error$stack.replace(/blob:.+?:\/.+?:/g, 'extension://scripts/bar-detection-worker.js:');
                  appendErrorStack(stack, error);
                  throw error;
                }
                const minPercentage = 1.25 + offsetPercentage;
                const {
                  horizontalBarSizeInfo = {},
                  verticalBarSizeInfo = {},
                  frameColor
                } = e.data;
                if (frameColor && typeof window !== 'undefined' && window.YLG_TINT && typeof window.YLG_TINT.ingestFrameColor === 'function') {
                  try { window.YLG_TINT.ingestFrameColor(frameColor.r, frameColor.g, frameColor.b); } catch (_) {}
                }
                const hTopIn = horizontalBarSizeInfo.topPercentage !== undefined ? { percentage: horizontalBarSizeInfo.topPercentage, certainty: horizontalBarSizeInfo.certainty, color: horizontalBarSizeInfo.color } : horizontalBarSizeInfo;
                const hBotIn = horizontalBarSizeInfo.bottomPercentage !== undefined ? { percentage: horizontalBarSizeInfo.bottomPercentage, certainty: horizontalBarSizeInfo.certainty, color: horizontalBarSizeInfo.color } : horizontalBarSizeInfo;
                const vLeftIn = verticalBarSizeInfo.topPercentage !== undefined ? { percentage: verticalBarSizeInfo.topPercentage, certainty: verticalBarSizeInfo.certainty, color: verticalBarSizeInfo.color } : verticalBarSizeInfo;
                const vRightIn = verticalBarSizeInfo.bottomPercentage !== undefined ? { percentage: verticalBarSizeInfo.bottomPercentage, certainty: verticalBarSizeInfo.certainty, color: verticalBarSizeInfo.color } : verticalBarSizeInfo;

                let topPct = detectHorizontal ? this.averagePercentage(hTopIn, this.current.top, minPercentage, this.history.top, averageHistorySize) : undefined;
                let bottomPct = detectHorizontal ? this.averagePercentage(hBotIn, this.current.bottom, minPercentage, this.history.bottom, averageHistorySize) : undefined;
                let leftPct = detectVertical ? this.averagePercentage(vLeftIn, this.current.left, minPercentage, this.history.left, averageHistorySize) : undefined;
                let rightPct = detectVertical ? this.averagePercentage(vRightIn, this.current.right, minPercentage, this.history.right, averageHistorySize) : undefined;

                let horizontalPercentage = detectHorizontal ? this.averagePercentage(horizontalBarSizeInfo, this.current.horizontal, minPercentage, this.history.horizontal, averageHistorySize) : undefined;
                let verticalPercentage = detectVertical ? this.averagePercentage(verticalBarSizeInfo, this.current.vertical, minPercentage, this.history.vertical, averageHistorySize) : undefined;

                if (topPct !== undefined && bottomPct !== undefined) {
                  horizontalPercentage = Math.round(((topPct + bottomPct) / 2) * 100) / 100;
                } else if (topPct !== undefined || bottomPct !== undefined) {
                  topPct = topPct !== undefined ? topPct : (this.current.top ? this.current.top.percentage : 0);
                  bottomPct = bottomPct !== undefined ? bottomPct : (this.current.bottom ? this.current.bottom.percentage : 0);
                  horizontalPercentage = Math.round(((topPct + bottomPct) / 2) * 100) / 100;
                }
                if (leftPct !== undefined && rightPct !== undefined) {
                  verticalPercentage = Math.round(((leftPct + rightPct) / 2) * 100) / 100;
                } else if (leftPct !== undefined || rightPct !== undefined) {
                  leftPct = leftPct !== undefined ? leftPct : (this.current.left ? this.current.left.percentage : 0);
                  rightPct = rightPct !== undefined ? rightPct : (this.current.right ? this.current.right.percentage : 0);
                  verticalPercentage = Math.round(((leftPct + rightPct) / 2) * 100) / 100;
                }

                let barsFound = horizontalPercentage !== undefined || verticalPercentage !== undefined;
                await this.ambientlight.stats.updateBarDetectionResult(barsFound, horizontalBarSizeInfo, verticalBarSizeInfo, horizontalPercentage ?? currentHorizontalPercentage ?? 0, verticalPercentage ?? currentVerticalPercentage ?? 0);
                if (e.data.id !== this.runId) {
                  resolve();
                  return;
                }
                const prevTop = this.current.top ? this.current.top.percentage : 0;
                const prevBottom = this.current.bottom ? this.current.bottom.percentage : 0;
                const prevLeft = this.current.left ? this.current.left.percentage : 0;
                const prevRight = this.current.right ? this.current.right.percentage : 0;
                const hChanged = detectHorizontal && horizontalPercentage !== undefined && (
                  horizontalPercentage !== currentHorizontalPercentage ||
                  (topPct !== undefined && topPct !== prevTop) ||
                  (bottomPct !== undefined && bottomPct !== prevBottom)
                );
                const vChanged = detectVertical && verticalPercentage !== undefined && (
                  verticalPercentage !== currentVerticalPercentage ||
                  (leftPct !== undefined && leftPct !== prevLeft) ||
                  (rightPct !== undefined && rightPct !== prevRight)
                );
                this.warmupRuns++;
                const barsChanged = barsFound && (hChanged || vChanged);
                if (barsChanged) {
                  this.stableRuns = 0;
                  this.changes.push(performance.now());
                } else {
                  this.stableRuns = Math.min(20, this.stableRuns + 1);
                }
                if (horizontalPercentage !== undefined) {
                  this.current.horizontal = { percentage: horizontalPercentage, color: horizontalBarSizeInfo.color };
                }
                if (topPct !== undefined) this.current.top = { percentage: topPct, color: horizontalBarSizeInfo.color };
                if (bottomPct !== undefined) this.current.bottom = { percentage: bottomPct, color: horizontalBarSizeInfo.color };
                if (verticalPercentage !== undefined) {
                  this.current.vertical = { percentage: verticalPercentage, color: verticalBarSizeInfo.color };
                }
                if (leftPct !== undefined) this.current.left = { percentage: leftPct, color: verticalBarSizeInfo.color };
                if (rightPct !== undefined) this.current.right = { percentage: rightPct, color: verticalBarSizeInfo.color };
                if (barsChanged) {
                  callback(horizontalPercentage, verticalPercentage, {
                    top: topPct,
                    bottom: bottomPct,
                    left: leftPct,
                    right: rightPct
                  });
                }
                resolve();
              } catch (ex) {
                reject(ex);
              }
            };
          }.bind(this));
          this.worker.postMessage({
            id: runId,
            canvasInfo,
            detectColored,
            offsetPercentage,
            detectHorizontal,
            currentHorizontalPercentage,
            detectVertical,
            currentVerticalPercentage,
            ratio,
            allowedAnomaliesPercentage,
            allowedUnevenBarsPercentage,
            xOffsetSize: averageHistorySize
          }, canvasInfo.bitmap ? [canvasInfo.bitmap] : undefined);
          await onMessagePromise;
          if (this.runId !== runId) return;
          const now = performance.now();
          const duration = now - start;
          this.ambientlight.stats.addBarDetectionDuration(duration);
          if (this.changes.length > 1) {
            const minuteAgo = performance.now() - 60000;
            this.changes = this.changes.filter(change => change > minuteAgo);
          } else if (!this.changes.length) {
            this.changes.push(now - 3001);
          }
          const warmingUp = this.warmupRuns < 3 && ((detectHorizontal && this.history.top.length < 2) || (detectVertical && this.history.left.length < 2));
          const lastChange = this.changes[this.changes.length - 1];
          const recentChange = (now - lastChange) < 4000;
          const baseThrottle = warmingUp ? 900 : recentChange ? 1500 : (this.stableRuns >= 4 ? 4000 : 2500);
          const throttle = Math.max(baseThrottle, Math.min(5000, Math.pow(duration, 1.2) - 250));
          this.ambientlight.stats.updateBarDetectionInfo(throttle, this.changes[this.changes.length - 1]);
          this.timeout = setTimeout(wrapErrorHandler(() => {
            this.timeout = undefined;
            if (this.runId !== runId) return;
            this.running = false;
          }), throttle);
        } catch (ex) {
          var _ex$message;
          const isKnownError = ((_ex$message = ex.message) === null || _ex$message === void 0 ? void 0 : _ex$message.includes('ImageBitmap construction failed')) || ex.name === 'DataCloneError';
          if (!isKnownError) {
            var _buffer$ctx, _buffer$ctx$construct, _buffer$constructor, _bufferCtx, _bufferCtx$constructo, _canvasInfo2, _canvasInfo$canvas$co, _canvasInfo$ctx, _canvasInfo$ctx$const, _canvasInfo3, _canvasInfo$bitmap$co;
            ex.details = {
              ...(ex.details ? {
                details: ex.details
              } : {}),
              detectColored,
              offsetPercentage,
              detectHorizontal,
              currentHorizontalPercentage,
              detectVertical,
              currentVerticalPercentage,
              ratio,
              allowedToTransfer,
              buffer: buffer ? {
                width: buffer.width,
                height: buffer.height,
                ctx: (_buffer$ctx = buffer.ctx) === null || _buffer$ctx === void 0 ? void 0 : (_buffer$ctx$construct = _buffer$ctx.constructor) === null || _buffer$ctx$construct === void 0 ? void 0 : _buffer$ctx$construct.name,
                type: (_buffer$constructor = buffer.constructor) === null || _buffer$constructor === void 0 ? void 0 : _buffer$constructor.name
              } : undefined,
              bufferCtx: (_bufferCtx = bufferCtx) === null || _bufferCtx === void 0 ? void 0 : (_bufferCtx$constructo = _bufferCtx.constructor) === null || _bufferCtx$constructo === void 0 ? void 0 : _bufferCtx$constructo.name,
              canvasInfo: canvasInfo ? {
                canvas: (_canvasInfo2 = canvasInfo) !== null && _canvasInfo2 !== void 0 && _canvasInfo2.canvas ? {
                  width: canvasInfo.canvas.width,
                  height: canvasInfo.canvas.height,
                  type: (_canvasInfo$canvas$co = canvasInfo.canvas.constructor) === null || _canvasInfo$canvas$co === void 0 ? void 0 : _canvasInfo$canvas$co.name
                } : undefined,
                ctx: (_canvasInfo$ctx = canvasInfo.ctx) === null || _canvasInfo$ctx === void 0 ? void 0 : (_canvasInfo$ctx$const = _canvasInfo$ctx.constructor) === null || _canvasInfo$ctx$const === void 0 ? void 0 : _canvasInfo$ctx$const.name,
                bitmap: (_canvasInfo3 = canvasInfo) !== null && _canvasInfo3 !== void 0 && _canvasInfo3.bitmap ? {
                  width: canvasInfo.bitmap.width,
                  height: canvasInfo.bitmap.height,
                  type: (_canvasInfo$bitmap$co = canvasInfo.bitmap.constructor) === null || _canvasInfo$bitmap$co === void 0 ? void 0 : _canvasInfo$bitmap$co.name
                } : undefined
              } : undefined
            };
          }
          if (this.runId === runId) {
            var _canvasInfo4;
            if ((_canvasInfo4 = canvasInfo) !== null && _canvasInfo4 !== void 0 && _canvasInfo4.bitmap) {
              canvasInfo.bitmap.close();
            }
            this.running = false;
          }
          if (this.catchedDetectBarSizeError || isKnownError) return;
          this.catchedDetectBarSizeError = true;
          throw ex;
        }
      };
      this.ambientlight = ambientlight;
    }
    averagePercentage(barSizeInfo = {}, currentInfo = {}, minPercentage, history, averageHistorySize) {
      let {
        percentage,
        color,
        certainty
      } = barSizeInfo;
      let {
        percentage: currentPercentage,
        color: currentColor
      } = currentInfo;
      let colorChanged = false;
      if (currentColor && color) {
        if (Math.abs(currentColor[0] - color[0]) + Math.abs(currentColor[1] - color[1]) + Math.abs(currentColor[2] - color[2]) > 50) {
          if (percentage === undefined || certainty < 0.8) percentage = 0;
          certainty = 1;
          colorChanged = true;
        }
      }
      // Inconclusive / fade-to-black frame: never poison history with 0 or flash bars back on.
      if (percentage === undefined) {
        return;
      }
      const detectedPercentage = percentage < minPercentage ? 0 : percentage;
      let percentages = [...history, {
        percentage: detectedPercentage,
        certainty,
        color
      }];
      for (const info of percentages) {
        info.occurrences = percentages.filter(item => Math.abs(info.percentage - item.percentage) <= this.groupByPercentage).length;
      }
      const bestEntry = percentages.reduce((a, b) => (b.occurrences > a.occurrences || (b.occurrences === a.occurrences && b.percentage < a.percentage)) ? b : a);
      let chosen = parseFloat(bestEntry.percentage);
      if (!colorChanged && currentPercentage !== undefined) {
        const curOcc = (percentages.find(info => Math.abs(info.percentage - currentPercentage) <= this.groupByPercentage) || {}).occurrences || 0;
        const bestOcc = bestEntry.occurrences || 0;
        // Fast acquisition from 0 -> bar (2 matching frames) & fast un-crop from bar -> 0 (2 bright frames)
        const fastAcquire = currentPercentage === 0 && chosen > 0 && bestOcc >= Math.min(2, averageHistorySize);
        const fastUncrop = currentPercentage > 0 && chosen === 0 && detectedPercentage === 0 && bestOcc >= Math.min(2, averageHistorySize);
        if (!fastAcquire && !fastUncrop && chosen !== currentPercentage && (bestOcc - curOcc) <= history.length / 2) {
          chosen = currentPercentage;
        }
      }
      if (currentPercentage !== undefined && chosen !== 0) {
        const adjustment = chosen - currentPercentage;
        if (adjustment > -this.maxDivergencePercentage && adjustment <= 0) {
          const detAdj = detectedPercentage - currentPercentage;
          if (detAdj > -this.maxDivergencePercentage && detAdj <= 0) {
            chosen = undefined;
          } else {
            chosen = currentPercentage;
          }
        }
      }
      const ignoreRecurringLowerPercentage = currentPercentage !== undefined && chosen !== undefined && chosen > 0 && chosen < currentPercentage &&
        history.some(h => Math.abs(currentPercentage - h.percentage) <= this.groupByPercentage) &&
        history.some(h => Math.abs(detectedPercentage - h.percentage) <= this.groupByPercentage);
      if (colorChanged && chosen !== currentPercentage) {
        const nonDeviatingPercentages = history.filter(info => Math.abs(info.percentage - chosen) < this.maxDivergencePercentage);
        if (history.length !== nonDeviatingPercentages.length) {
          history.splice(0, history.length);
          history.push(...nonDeviatingPercentages);
        }
      }
      history.push({
        percentage: detectedPercentage,
        certainty,
        color
      });
      if (history.length > averageHistorySize) history.splice(0, history.length - averageHistorySize);
      if (ignoreRecurringLowerPercentage || chosen === undefined) {
        return;
      }
      return chosen < minPercentage ? 0 : chosen;
    }
  }

  const FRAMESYNC_DECODEDFRAMES = 0;
  const FRAMESYNC_DISPLAYFRAMES = 1;
  const FRAMESYNC_VIDEOFRAMES = 2;
  const DEBANDING_BLEND_MODE_LCD = 0;
  const DEBANDING_BLEND_MODE_OLED = 1;
  const version = getVersion();
  class Settings {
    constructor(ambientlight) {
      this.ambientlight = ambientlight;
      this.webGLCrashDate = undefined;
      this.webGLCrashVersion = undefined;
      prepareSettingsConfigOnce();
      const webGLCapable = supportsWebGL();
      const initialPatch = (typeof window !== 'undefined' && window.YLG_AMBIENT_VENDOR &&
        typeof window.YLG_AMBIENT_VENDOR.getInitialPatch === 'function')
        ? (window.YLG_AMBIENT_VENDOR.getInitialPatch() || {})
        : {};
      for (const setting of SettingsConfig) {
        if (!setting || !setting.name || setting.type === 'section') continue;
        const patchKey = `setting-${setting.name}`;
        let val = Object.prototype.hasOwnProperty.call(initialPatch, patchKey)
          ? initialPatch[patchKey]
          : setting.default;
        if (setting.name === 'webGL') {
          val = webGLCapable && val !== false;
        }
        this[setting.name] = val;
      }
      if (!this.webGL) {
        const spreadCfg = SettingsConfig.find(s => s.name === 'spread');
        if (spreadCfg) spreadCfg.max = 200;
        if (this.spread > 200) this.spread = 200;
      }
      this.handleWebGLCrash = async () => {
        this.webGLCrashDate = new Date();
        this.webGLCrashVersion = version;
        this.set('webGL', false, true, true);
        const spreadCfg = SettingsConfig.find(s => s.name === 'spread');
        if (spreadCfg) spreadCfg.max = 200;
        if (this.spread > 200) this.set('spread', 200, true, true);
        const al = this.ambientlight;
        if (al && al.projector instanceof ProjectorWebGL && al.projectorListElem) {
          try {
            if (typeof window !== 'undefined' && al.projector.handleWindowResize) {
              off(window, 'resize', al.projector.handleWindowResize, false);
            }
            al.projectorListElem.textContent = '';
            al.projector = new Projector2d(al, al.projectorListElem, al.initProjectorListeners, this);
            if (al.nonHdrProjectorBuffer && al.nonHdrProjectorBuffer.elem && al.nonHdrProjectorBuffer.elem.ctx instanceof WebGLContext) {
              const fallbackElem = new SafeOffscreenCanvas(1, 1, true);
              const fallbackCtx = fallbackElem.getContext('2d', ctxOptions);
              al.nonHdrProjectorBuffer = { elem: fallbackElem, ctx: fallbackCtx };
              al.projectorBuffer = al.nonHdrProjectorBuffer;
            }
            if (typeof al.recreateProjectors === 'function') al.recreateProjectors();
            if (typeof al.initProjectorListeners === 'function') al.initProjectorListeners();
            al.sizesChanged = true;
            al.buffersCleared = true;
            al.canvassesInvalidated = true;
          } catch (_) {}
        }
      };
      this.updateWebGLCrashDescription = () => {};
      this.onCloseMenu = () => {};
      this.onLoaded = () => {};
      this.onError = () => {};
      this.getKeys = () => ({});
      this.updateVisibility = () => {};
      this.updateAverageVideoFramesDifferenceInfo = () => {};
      this.saveStorageEntry = () => {};
      this.setWarning = () => {};
      this.displayBezelForSetting = () => {};
      this.updateHdr = () => {};
      return Promise.resolve(this);
    }
    set(name, value, dontSave = true, dontDispatch = true) {
      if (name === 'webGL' && value && !supportsWebGL()) value = false;
      this[name] = value;
      void dontSave;
      void dontDispatch;
    }
    async updateBufferProjectorWebGLCtx() {
      var _this$ambientlight$pr, _this$ambientlight$pr2;
      if (!((_this$ambientlight$pr = this.ambientlight.projectorBuffer) !== null && _this$ambientlight$pr !== void 0 && (_this$ambientlight$pr2 = _this$ambientlight$pr.ctx) !== null && _this$ambientlight$pr2 !== void 0 && _this$ambientlight$pr2.initCtx)) return;
      try {
        var _this$ambientlight$pr3, _this$ambientlight$pr4;
        await new Promise(resolve => setTimeout$1(resolve, 0));
        if (!((_this$ambientlight$pr3 = this.ambientlight.projectorBuffer) !== null && _this$ambientlight$pr3 !== void 0 && (_this$ambientlight$pr4 = _this$ambientlight$pr3.ctx) !== null && _this$ambientlight$pr4 !== void 0 && _this$ambientlight$pr4.initCtx)) return;
        if (!(await this.ambientlight.projectorBuffer.ctx.initCtx(true))) return;
      } catch (ex) {
        this.ambientlight.projectorBuffer.ctx.setWebGLWarning('change');
        throw ex;
      }
    }
    resetFrameFading() {
      var _SettingsConfig$find;
      const frameFadingDefaultValue = (_SettingsConfig$find = SettingsConfig.find(s => s.name === 'frameFading')) === null || _SettingsConfig$find === void 0 ? void 0 : _SettingsConfig$find.default;
      if (this['frameFading'] === frameFadingDefaultValue) return;
      this.set('frameFading', frameFadingDefaultValue, true, true);
      this.updateProjectorWebGLCtx();
    }
    async updateProjectorWebGLCtx() {
      var _this$ambientlight$pr5;
      if (!((_this$ambientlight$pr5 = this.ambientlight.projector) !== null && _this$ambientlight$pr5 !== void 0 && _this$ambientlight$pr5.initCtx)) return;
      try {
        var _this$ambientlight$pr6;
        await new Promise(resolve => setTimeout$1(resolve, 0));
        if (!((_this$ambientlight$pr6 = this.ambientlight.projector) !== null && _this$ambientlight$pr6 !== void 0 && _this$ambientlight$pr6.initCtx)) return;
        if (!(await this.ambientlight.projector.initCtx(true))) return;
      } catch (ex) {
        this.ambientlight.projector.setWebGLWarning('change');
        throw ex;
      }
    }
  }
  Settings.getStoredSettingsCached = async () => ({});
  const WIDTH = 512;
  const HEIGHT = 512;
  class ProjectorShadow {
    constructor(offscreen = true) {
      this.plotKeyframes = (length, powerOf, darkest) => {
        const keyframes = [];
        for (let i = 1; i < length; i++) {
          keyframes.push({
            p: i / length,
            o: Math.pow(i / length, powerOf) * darkest
          });
        }
        return keyframes.map(({
          p,
          o
        }) => ({
          p: Math.round(p * 10000) / 10000,
          o: Math.round(o * 10000) / 10000
        }));
      };
      this.drawGradient = (...args) => {
        const [size, edge, keyframes, fadeOutFrom, darkest, horizontal] = args;
        const points = [0, ...keyframes.map(e => Math.max(0, edge - edge * e.p - edge * fadeOutFrom * (1 - e.p))), edge - edge * fadeOutFrom, edge + size + edge * fadeOutFrom, ...keyframes.reverse().map(e => Math.min(edge + size + edge, edge + size + edge * e.p + edge * fadeOutFrom * (1 - e.p))), edge + size + edge];
        const pointMax = points[points.length - 1];
        let gradientStops = [];
        gradientStops.push([Math.min(1, points[0] / pointMax), `rgba(0,0,0,${darkest})`]);
        for (let i = 0; i < keyframes.length; i++) {
          const e = keyframes[i];
          gradientStops.push([Math.min(1, points[0 + keyframes.length - i] / pointMax), `rgba(0,0,0,${e.o})`, i, e]);
        }
        gradientStops.push([Math.min(1, points[1 + keyframes.length] / pointMax), `rgba(0,0,0,0)`]);
        gradientStops.push([Math.min(1, points[2 + keyframes.length] / pointMax), `rgba(0,0,0,0)`]);
        keyframes.reverse();
        for (let i = 0; i < keyframes.length; i++) {
          const e = keyframes[i];
          gradientStops.push([Math.min(1, points[2 + keyframes.length * 2 - i] / pointMax), `rgba(0,0,0,${e.o})`, i, e]);
        }
        gradientStops.push([Math.min(1, points[3 + keyframes.length * 2] / pointMax), `rgba(0,0,0,${darkest})`]);
        gradientStops = gradientStops.map(args => {
          var _args$, _args$2;
          return [Math.round(args[0] * 10000) / 10000, args[1], args[2], (_args$ = args[3]) === null || _args$ === void 0 ? void 0 : _args$.p, (_args$2 = args[3]) === null || _args$2 === void 0 ? void 0 : _args$2.o];
        });
        const gradient = this.ctx.createLinearGradient(0, 0, horizontal ? WIDTH : 0, !horizontal ? HEIGHT : 0);
        for (let i = 0; i < gradientStops.length; i++) {
          const gs = gradientStops[i];
          try {
            gradient.addColorStop(...gs);
          } catch (ex) {
            ex.details = {
              i,
              gs,
              size,
              edge,
              fadeOutFrom,
              darkest,
              horizontal,
              Ωpoints: JSON.parse(JSON.stringify(points)),
              Ωkeyframes: JSON.parse(JSON.stringify(keyframes)),
              ΩgradientStops: JSON.parse(JSON.stringify(gradientStops))
            };
            throw ex;
          }
        }
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, WIDTH, HEIGHT);
      };
      this.elem = offscreen ? new SafeOffscreenCanvas(512, 512, true) : new Canvas(512, 512);
      this.ctx = this.elem.getContext('2d', {
        ...ctxOptions,
        alpha: true
      });
    }
    rescale(scale, projectorSize, settings) {
      if (this.elem.style) {
        this.elem.style.transform = `scale(${scale.x + 0.01}, ${scale.y + 0.01})`;
      }
      const {
        spreadFadeCurve,
        spreadFadeStart,
        directionTopEnabled,
        directionRightEnabled,
        directionBottomEnabled,
        directionLeftEnabled
      } = settings;
      const cacheKey = JSON.stringify({
        scale,
        projectorSize,
        spreadFadeCurve,
        spreadFadeStart,
        directionTopEnabled,
        directionRightEnabled,
        directionBottomEnabled,
        directionLeftEnabled
      });
      if (this.elem.width !== WIDTH || this.elem.height !== HEIGHT) {
        this.elem.width = WIDTH;
        this.elem.height = HEIGHT;
      } else if (this.cacheKey !== cacheKey) {
        this.ctx.clearRect(0, 0, WIDTH, HEIGHT);
      } else {
        return;
      }
      const edge = {
        w: (projectorSize.w * scale.x - projectorSize.w) / 2 / scale.x,
        h: (projectorSize.h * scale.y - projectorSize.h) / 2 / scale.y
      };
      const video = {
        w: projectorSize.w / scale.x,
        h: projectorSize.h / scale.y
      };
      const darkest = 1;
      const easing = 16 / (spreadFadeCurve * 0.64);
      const keyframes = this.plotKeyframes(256, easing, darkest);
      let fadeOutFrom = spreadFadeStart / 100;
      const fadeOutMinH = -(video.h / 2 / edge.h);
      const fadeOutMinW = -(video.w / 2 / edge.w);
      fadeOutFrom = Math.max(fadeOutFrom, fadeOutMinH, fadeOutMinW);
      try {
        this.drawGradient(video.h, edge.h, keyframes, fadeOutFrom, darkest, false);
        this.drawGradient(video.w, edge.w, keyframes, fadeOutFrom, darkest, true);
      } catch (ex) {
        ex.details = {
          ...ex.details,
          scale: {
            ...scale
          },
          projectorSize: {
            ...projectorSize
          },
          easing
        };
        throw ex;
      }
      const scaleW = WIDTH / (video.w + edge.w + edge.w);
      const scaleH = HEIGHT / (video.h + edge.h + edge.h);
      this.ctx.fillStyle = '#000000';
      if (!directionTopEnabled) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(scaleW * edge.w, scaleH * edge.h);
        this.ctx.lineTo(scaleW * (edge.w + video.w / 2), scaleH * (edge.h + video.h / 2));
        this.ctx.lineTo(scaleW * (edge.w + video.w), scaleH * edge.h);
        this.ctx.lineTo(scaleW * (edge.w + video.w + edge.w), 0);
        this.ctx.fill();
      }
      if (!directionRightEnabled) {
        this.ctx.beginPath();
        this.ctx.lineTo(scaleW * (edge.w + video.w + edge.w), 0);
        this.ctx.lineTo(scaleW * (edge.w + video.w), scaleH * edge.h);
        this.ctx.lineTo(scaleW * (edge.w + video.w / 2), scaleH * (edge.h + video.h / 2));
        this.ctx.lineTo(scaleW * (edge.w + video.w), scaleH * (edge.h + video.h));
        this.ctx.lineTo(scaleW * (edge.w + video.w + edge.w), scaleH * (edge.h + video.h + edge.h));
        this.ctx.fill();
      }
      if (!directionBottomEnabled) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, scaleH * (edge.h + video.h + edge.h));
        this.ctx.lineTo(scaleW * edge.w, scaleH * (edge.h + video.h));
        this.ctx.lineTo(scaleW * (edge.w + video.w / 2), scaleH * (edge.h + video.h / 2));
        this.ctx.lineTo(scaleW * (edge.w + video.w), scaleH * (edge.h + video.h));
        this.ctx.lineTo(scaleW * (edge.w + video.w + edge.w), scaleH * (edge.h + video.h + edge.h));
        this.ctx.fill();
      }
      if (!directionLeftEnabled) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(scaleW * edge.w, scaleH * edge.h);
        this.ctx.lineTo(scaleW * (edge.w + video.w / 2), scaleH * (edge.h + video.h / 2));
        this.ctx.lineTo(scaleW * edge.w, scaleH * (edge.h + video.h));
        this.ctx.lineTo(0, scaleH * (edge.h + video.h + edge.h));
        this.ctx.fill();
      }
      this.cacheKey = cacheKey;
    }
  }

  class Projector2d {
    constructor(ambientlight, containerElem, initProjectorListeners, settings) {
      this.type = 'Projector2d';
      this.width = 1;
      this.height = 1;
      this.lostCount = 0;
      this.onProjectorCtxLost = () => {
        var _this$shadow;
        console.warn('Lost 2d projector');
        this.lostCount++;
        if ((_this$shadow = this.shadow) !== null && _this$shadow !== void 0 && _this$shadow.elem) {
          this.shadow.elem.width = 1;
        }
        this.settings.setWarning(`Failed to restore the renderer from a GPU crash.${canvas2DCrashTips}`);
      };
      this.onProjectorCtxRestored = event => {
        if (this.lostCount >= 3 * this.projectors.length) {
          console.error('Projector2D context restore failed 3 times');
          this.settings.setWarning(`Failed to restore 3 times the renderer from a GPU crash.${canvas2DCrashTips}`);
          return;
        }
        console.warn('Restored 2d projector');
        const projectorElem = event.currentTarget;
        projectorElem.width = 1;
        this.ambientlight.buffersCleared = true;
        this.ambientlight.sizesChanged = true;
        this.ambientlight.barDetection.clear();
        if (this.scheduledRedrawAfterRestoreId) cancelAnimationFrame(this.scheduledRedrawAfterRestoreId);
        this.scheduledRedrawAfterRestoreId = raf(async () => {
          this.scheduledRedrawAfterRestoreId = undefined;
          await this.ambientlight.optionalFrame();
          this.initProjectorListeners();
          this.settings.setWarning('');
        });
      };
      this.ambientlight = ambientlight;
      this.containerElem = containerElem;
      this.initProjectorListeners = initProjectorListeners;
      this.settings = settings;
      this.shadow = new ProjectorShadow(false);
      this.shadow.elem.classList.add('ambientlight__shadow');
      this.containerElem.appendChild(this.shadow.elem);
      this.boundaryElem = this.shadow.elem;
    }
    remove() {
      this.containerElem.remove(this.projectorListElem);
    }
    recreate(levels) {
      this.levels = levels;
      if (!this.projectors) {
        this.projectors = [];
      }
      this.projectors = this.projectors.filter(function removeExcessProjector(projector, i) {
        if (i >= levels) {
          projector.elem.remove();
          return false;
        }
        return true;
      });
      for (let i = this.projectors.length; i < levels; i++) {
        const projectorElem = new Canvas(this.width, this.height);
        projectorElem.classList.add('ambientlight__projector');
        on(projectorElem, 'contextlost', this.onProjectorCtxLost);
        on(projectorElem, 'contextrestored', this.onProjectorCtxRestored);
        const projectorCtx = projectorElem.getContext('2d', ctxOptions);
        this.containerElem.prepend(projectorElem);
        this.projectors.push({
          elem: projectorElem,
          ctx: projectorCtx
        });
      }
    }
    resize(width, height) {
      this.width = width;
      this.height = height;
      for (const projector of this.projectors) {
        if (projector.elem.width !== width) projector.elem.width = width;
        if (projector.elem.height !== height) projector.elem.height = height;
      }
    }
    rescale(scales, lastScale, projectorSize, crop, settings) {
      this.crop = crop;
      for (let i = 0; i < scales.length; i++) {
        this.projectors[i].elem.style.transform = `scale(${scales[i].x}, ${scales[i].y})`;
      }
      this.shadow.rescale(lastScale, projectorSize, settings);
    }
    draw(src) {
      const srcWidth = src.videoWidth || src.width;
      const srcHeight = src.videoHeight || src.height;
      const crop = this.crop || [0, 0, 0, 0];
      const cL = crop[0] || 0;
      const cT = crop[1] || 0;
      const cR = crop.length >= 4 ? (crop[2] || 0) : cL;
      const cB = crop.length >= 4 ? (crop[3] || 0) : cT;
      const croppedSrcX = srcWidth * cL;
      const croppedSrcY = srcHeight * cT;
      const croppedSrcWidth = srcWidth * Math.max(0.1, 1 - cL - cR);
      const croppedSrcHeight = srcHeight * Math.max(0.1, 1 - cT - cB);
      for (const projector of this.projectors) {
        projector.ctx.drawImage(src, croppedSrcX, croppedSrcY, croppedSrcWidth, croppedSrcHeight, 0, 0, projector.elem.width, projector.elem.height);
      }
    }
    clearRect() {
      for (const projector of this.projectors) {
        projector.ctx.clearRect(0, 0, projector.elem.width, projector.elem.height);
      }
    }
  }

  class ProjectorWebGL {
    constructor(ambientlight, containerElem, initProjectorListeners, settings) {
      this.type = 'ProjectorWebGL';
      this.lostCount = 0;
      this.blurLostCount = 0;
      this.scales = [{
        x: 1,
        y: 1
      }];
      this.projectors = [];
      this.atTop = true;
      this.handleWindowResize = async () => {
        if (this.ambientlight.isPageHidden) return;
        this.updateCrop();
        await this.ambientlight.optionalFrame();
      };
      this.handleAtTopChange = async atTop => {
        this.atTop = atTop;
        if (this.ambientlight.isPageHidden) return;
        this.updateCrop();
        this.ambientlight.buffersCleared = true;
        await this.ambientlight.optionalFrame();
      };
      this.drawIndex = 0;
      this.drawBorder = 0;
      this.drawTextureSize = {
        width: 0,
        height: 0
      };
      this.draw = src => {
        var _src$ctx, _this$fTextureOpacity;
        if (!this.ctx || this.ctxIsInvalid || (_src$ctx = src.ctx) !== null && _src$ctx !== void 0 && _src$ctx.ctxIsInvalid || this.lost || !this.viewport) return;
        if (this.projectorsCount > 1 && this.projectorsCount !== ((_this$fTextureOpacity = this.fTextureOpacity) === null || _this$fTextureOpacity === void 0 ? void 0 : _this$fTextureOpacity.length)) return;
        if (!this.cropped) this.updateCrop();
        const srcWidth = src.videoWidth || src.width;
        const srcHeight = src.videoHeight || src.height;
        const textureMipmapLevel = Math.max(0, Math.log(srcHeight / this.height) / Math.log(2) - 0);
        if (textureMipmapLevel !== this.fTextureMipmapLevel) {
          this.fTextureMipmapLevel = textureMipmapLevel;
          this.ctx.uniform1f(this.fTextureMipmapLevelLoc, textureMipmapLevel);
        }
        const subProjectorsDimensionMultiplier = Math.sqrt(this.subProjectorsCount);
        const textureSize = this.projectorsCount > 1 ? {
          width: (srcWidth + this.drawBorder) * subProjectorsDimensionMultiplier,
          height: (srcHeight + this.drawBorder) * subProjectorsDimensionMultiplier
        } : {
          width: srcWidth,
          height: srcHeight
        };
        const updateTextureSize = this.drawTextureSize.width !== textureSize.width || this.drawTextureSize.height !== textureSize.height;
        const blurCanvasBound = Math.floor(this.blurBound / this.blurCanvasScale);
        const blurCanvasWidthMinBounds = this.blurCanvas.width - blurCanvasBound * 2;
        const blurCanvasHeightMinBounds = this.blurCanvas.height - blurCanvasBound * 2;
        const internalFormat = this.ctx.RGBA;
        const format = this.ctx.RGBA;
        const formatType = this.ctx.UNSIGNED_BYTE;
        let start = this.settings.showResolutions ? performance.now() : undefined;
        if (this.projectorsCount > 1) {
          if (updateTextureSize) {
            this.drawInitial = true;
            this.drawIndex = 0;
          }
          const filledOpacities = this.fTextureOpacity.slice(this.projectorsCount - 1 - this.drawIndex);
          const emptyOpacities = this.fTextureOpacity.slice(0, this.projectorsCount - 1 - this.drawIndex);
          const opacities = [...(this.drawInitial ? filledOpacities.map((o, i) => i === 0 ? emptyOpacities.reduce((s, o) => s + o, o) : o) : filledOpacities), ...(this.drawInitial ? emptyOpacities.map(() => 0) : emptyOpacities)];
          const textureIndex = Math.floor(this.drawIndex / this.subProjectorsCount);
          const previousTextureIndex = Math.floor((this.drawIndex - 1) / this.subProjectorsCount);
          const isNewTexture = textureIndex !== previousTextureIndex;
          const drawInitialAndIsNewTexture = this.drawInitial && isNewTexture;
          const subIndex = this.drawIndex % this.subProjectorsCount;
          const xIndex = subIndex % subProjectorsDimensionMultiplier;
          const yIndex = Math.floor(subIndex / subProjectorsDimensionMultiplier) % subProjectorsDimensionMultiplier;
          const x = (srcWidth + this.drawBorder) * xIndex;
          const y = (srcHeight + this.drawBorder) * yIndex;
          if (this.drawInitial) {
            const isLastSubTexture = this.drawIndex == this.projectorsCount - 1;
            if (isLastSubTexture) this.drawInitial = false;
          }
          this.ctx.uniform1fv(this.fTextureOpacityLoc, new Float32Array(opacities));
          this.ctx.activeTexture(this.ctx[`TEXTURE${textureIndex + 1}`]);
          if (drawInitialAndIsNewTexture) {
            this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, internalFormat, textureSize.width, textureSize.height, 0, format, formatType, null);
          }
          this.ctx.texSubImage2D(this.ctx.TEXTURE_2D, 0, x, y, format, formatType, src);
          this.ctx.generateMipmap(this.ctx.TEXTURE_2D);
        } else {
          if (updateTextureSize) {
            this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, internalFormat, format, formatType, src);
          } else {
            this.ctx.texSubImage2D(this.ctx.TEXTURE_2D, 0, 0, 0, format, formatType, src);
          }
          this.ctx.generateMipmap(this.ctx.TEXTURE_2D);
        }
        if (this.settings.showResolutions) this.loadTime = performance.now() - start;
        if (this.settings.showResolutions) start = performance.now();
        this.ctx.drawArrays(this.ctx.TRIANGLES, 0, this.vPosition.length / 2);
        const isNewTextureUpload = this.drawTextureSize.width === 0 && this.drawTextureSize.height === 0;
        if (isNewTextureUpload) {
          this.checkForDrawErrors();
        }
        if (this.settings.showResolutions) this.drawTime = performance.now() - start;
        if (this.settings.showResolutions) start = performance.now();
        this.blurCtx.clearRect(0, 0, this.blurCanvas.width, this.blurCanvas.height);
        if (this.settings.showResolutions) {
          this.blurClearTime = performance.now() - start;
          start = performance.now();
        }
        this.blurCtx.drawImage(this.elem, blurCanvasBound, blurCanvasBound, blurCanvasWidthMinBounds, blurCanvasHeightMinBounds);
        if (this.settings.showResolutions) this.blurDrawTime = performance.now() - start;
        if (updateTextureSize) {
          this.drawTextureSize = textureSize;
        }
        this.drawIndex = (this.drawIndex + 1 + Math.round(Math.random() * 0.5)) % this.projectorsCount;
      };
      this.drawErrors = [];
      this.checkForDrawErrors = () => {
        var _this$program;
        const webGLError = this.ctx.getError();
        if (webGLError === this.ctx.NO_ERROR) {
          this.drawErrors.length = 0;
          this.setWarning('');
          return;
        }
        this.drawInitial = true;
        const error = new AmbientlightError(`WebGL error: ${webGLErrorToString(webGLError)}`, {
          program: (_this$program = this.program) === null || _this$program === void 0 ? void 0 : _this$program.toString(),
          webGLVersion: this.webGLVersion,
          majorPerformanceCaveat: this.majorPerformanceCaveat,
          ctxOptions: this.ctxOptions
        });
        error.name = 'ProjectorWebGLDrawError';
        this.drawErrors.push(error);
        if (this.drawErrors.length < 3) {
          console.warn(error);
          this.ambientlight.setDrawWarning(error);
          return;
        }
        error.details.previousErrors = this.drawErrors.slice(0, -1);
        throw error;
      };
      this.onBlurCtxLost = wrapErrorHandler(function wrappedOnBlurCtxLost(event) {
        var _this$shadow;
        event.preventDefault();
        this.blurLost = true;
        this.blurLostCount++;
        this.invalidateShaderCache();
        if ((_this$shadow = this.shadow) !== null && _this$shadow !== void 0 && _this$shadow.elem) {
          this.shadow.elem.width = 1;
        }
        console.log(`ProjectorWebGL blur context lost (${this.blurLostCount})`);
        this.setWebGLWarning('restore');
        this.ambientlight.barDetection.clear();
      }.bind(this));
      this.onBlurCtxRestored = wrapErrorHandler(async function wrappedOnBlurCtxRestored() {
        console.log(`ProjectorWebGL blur context restored (${this.blurLostCount})`);
        if (this.blurLostCount >= 3) {
          console.error('ProjectorWebGL blur context was lost 3 times. The current restoration has been aborted to prevent an infinite restore loop.');
          this.setWebGLWarning('3 times restore');
          this.settings.handleWebGLCrash();
          return;
        }
        await new Promise(resolve => requestAnimationFrame(resolve));
        this.initBlurCtx();
        if (this.blurCtx && (!this.blurCtx.isContextLost || !this.blurCtx.isContextLost())) {
          if (!this.ctxIsInvalid) {
            var _this$ambientlight$pr;
            this.initProjectorListeners();
            this.blurLost = false;
            if (!this.lost && !((_this$ambientlight$pr = this.ambientlight.projectorBuffer) !== null && _this$ambientlight$pr !== void 0 && _this$ambientlight$pr.lost)) this.setWarning('');
            this.ambientlight.barDetection.clear();
          }
        } else {
          console.error(`ProjectorWebGL blur context restore failed (${this.blurLostCount})`);
          this.setWebGLWarning('restore');
        }
      }.bind(this));
      this.onCtxLost = wrapErrorHandler(function projectorCtxLost(event) {
        event.preventDefault();
        this.lost = true;
        this.lostCount++;
        this.program = undefined;
        this.invalidateShaderCache();
        console.log(`ProjectorWebGL context lost (${this.lostCount})`);
        this.setWebGLWarning('restore');
      }.bind(this));
      this.onCtxRestored = wrapErrorHandler(async function projectorCtxRestored() {
        if (this.lostCount >= 3) {
          console.error('ProjectorWebGL context restore failed 3 times');
          this.setWebGLWarning('3 times restore');
          this.settings.handleWebGLCrash();
          return;
        }
        try {
          await new Promise(resolve => requestAnimationFrame(resolve));
          if (!(await this.initCtx())) return;
        } catch (ex) {
          this.setWebGLWarning();
          throw ex;
        }
        this.initShadow();
        this.initBlurCtx();
        if (this.ctx) {
          if (!this.ctxIsInvalid) {
            var _this$ambientlight$pr2;
            this.initProjectorListeners();
            this.lost = false;
            if (!this.blurLost && !((_this$ambientlight$pr2 = this.ambientlight.projectorBuffer) !== null && _this$ambientlight$pr2 !== void 0 && _this$ambientlight$pr2.lost)) this.setWarning('');
          }
        } else {
          console.error(`ProjectorWebGL context restore failed (${this.lostCount})`);
          this.setWebGLWarning('restore');
          return;
        }
        if (this.handleRestored) this.handleRestored();
      }.bind(this));
      this.webglcontextcreationerrors = [];
      this.onCtxCreationError = wrapErrorHandler(function projectorCtxCreationError(e) {
        this.webglcontextcreationerrors.push({
          webGLVersion: this.webGLVersion,
          failIfMajorPerformanceCaveat: this.ctxOptions.failIfMajorPerformanceCaveat,
          message: e.statusMessage || '?',
          time: performance.now()
        });
      }.bind(this));
      return async function ProjectorWebGLConstructor() {
        this.ambientlight = ambientlight;
        this.atTop = ambientlight.atTop;
        this.containerElem = containerElem;
        this.initProjectorListeners = initProjectorListeners;
        this.settings = settings;
        this.setWarning = settings.setWarning;
        this.initShadow();
        this.initBlurCtx();
        const initialized = await this.initCtx();
        if (!initialized) this.setWebGLWarning('create');
        this.initializedTime = performance.now();
        return this;
      }.bind(this)();
    }
    invalidateShaderCache() {
      this.viewport = undefined;
      this.fVibrance = undefined;
      this.vPosition = undefined;
      this.vUV = undefined;
      this.cropped = undefined;
      this.fScale = undefined;
      this.fScaleStep = undefined;
      this.fScalesLength = undefined;
      this.fCrop = undefined;
      this.fTextureMipmapLevel = undefined;
      this.fTextureOpacity = undefined;
      this.drawTextureSize = {
        width: 0,
        height: 0
      };
    }
    remove() {
      this.containerElem.remove(this.elem);
    }
    resize(width, height) {
      this.width = width;
      this.height = height;
    }
    initShadow() {
      this.shadow = new ProjectorShadow();
      this.projectors[2] = {
        elem: this.shadow.elem,
        ctx: this.blurCtx
      };
    }
    setWebGLWarning(action = 'restore') {
      this.setWarning(`Failed to ${action} the WebGL renderer from a GPU crash.${canvasWebGLCrashTips}`);
    }
    initBlurCtx() {
      if (this.blurCanvas) {
        this.containerElem.removeChild(this.blurCanvas);
        if (this.blurCtx) {
          this.blurCanvas.removeEventListener('contextlost', this.onBlurCtxLost);
          this.blurCanvas.removeEventListener('contextrestored', this.onBlurCtxRestored);
        }
      }
      this.blurCanvas = document.createElement('canvas');
      this.blurCanvas.classList.add('ambientlight__projector');
      this.containerElem.prepend(this.blurCanvas);
      this.boundaryElem = this.blurCanvas;
      this.blurCanvas.addEventListener('contextlost', this.onBlurCtxLost);
      this.blurCanvas.addEventListener('contextrestored', this.onBlurCtxRestored);
      this.blurCtx = this.blurCanvas.getContext('2d', {
        ...ctxOptions,
        alpha: true,
        desynchronized: false
      });
      if (!this.blurCtx) {
        throw new Error('ProjectorWebGL blur context creation failed');
      }
      this.projectors[0] = {
        elem: this.blurCanvas,
        ctx: this.blurCtx
      };
      if (this.blurLost) {
        this.blurLost = false;
      }
    }
    async getMajorPerformanceCaveatDetected() {
      return !!this.majorPerformanceCaveat;
    }
    async majorPerformanceCaveatDetected() {
      if (this.majorPerformanceCaveat) return;
      this.majorPerformanceCaveat = true;
      const message = 'The browser warned that this is a slow device. If you have a graphics card, make sure to enable hardware acceleration in the browser.\n(The resolution setting has been turned down to 25% for better performance)';
      this.setWarning(message, true);
      if (this.settings.resolution > 25) {
        this.settings.set('resolution', 25, true, true);
      }
    }
    async noMajorPerformanceCaveatDetected() {
      this.majorPerformanceCaveat = false;
    }
    async initCtx(syncCompilation = false) {
      if (this.cancelCompilation) return false;
      if (this.compilationPromise) {
        this.cancelCompilation = true;
        await this.compilationPromise;
        this.cancelCompilation = undefined;
      }
      if ((this.webGLVersion === 2 || this.webGLVersion === 1) && !this.ctx && this.elem) {
        this.elem.removeEventListener('webglcontextlost', this.onCtxLost, false);
        this.elem.removeEventListener('webglcontextrestored', this.onCtxRestored, false);
        this.elem.removeEventListener('webglcontextcreationerror', this.onCtxCreationError, false);
        this.elem = undefined;
        this.webGLVersion = undefined;
      }
      if (!this.elem) {
        this.elem = new SafeOffscreenCanvas(1, 1);
        this.elem.addEventListener('webglcontextlost', this.onCtxLost, false);
        this.elem.addEventListener('webglcontextrestored', this.onCtxRestored, false);
        this.elem.addEventListener('webglcontextcreationerror', this.onCtxCreationError, false);
      }
      if (!this.ctx) {
        this.ctxOptions = {
          failIfMajorPerformanceCaveat: true,
          preserveDrawingBuffer: false,
          premultipliedAlpha: false,
          alpha: true,
          depth: false,
          antialias: false,
          desynchronized: false
        };
        this.webGLVersion = 2;
        this.ctx = this.elem.getContext('webgl2', this.ctxOptions);
        if (this.ctx) {
          this.noMajorPerformanceCaveatDetected();
        } else {
          this.webGLVersion = 1;
          this.ctx = this.elem.getContext('webgl', this.ctxOptions);
          if (this.ctx) {
            this.noMajorPerformanceCaveatDetected();
          } else {
            this.ctxOptions.failIfMajorPerformanceCaveat = false;
            this.webGLVersion = 2;
            this.ctx = this.elem.getContext('webgl2', this.ctxOptions);
            if (this.ctx) {
              this.majorPerformanceCaveatDetected();
            } else {
              this.webGLVersion = 1;
              this.ctx = this.elem.getContext('webgl', this.ctxOptions);
              if (this.ctx) {
                this.majorPerformanceCaveatDetected();
              } else {
                this.webGLVersion = undefined;
                await new Promise(resolve => setTimeout(resolve, 1000));
                const errors = this.webglcontextcreationerrors;
                this.webglcontextcreationerrors = [];
                let lastErrorMessage = '';
                for (const error of errors) {
                  const duplicate = error.message === lastErrorMessage;
                  lastErrorMessage = error.message;
                  if (duplicate) error.message = '"';
                }
                throw new AmbientlightError(`ProjectorWebGL context creation failed: ${lastErrorMessage}`, errors);
              }
            }
          }
        }
      }
      if (!this.ctx || this.ctx.isContextLost()) return;
      if ('drawingBufferColorSpace' in this.ctx && 'unpackColorSpace' in this.ctx) {
        this.ctx.drawingBufferColorSpace = ctxOptions.colorSpace;
        this.ctx.unpackColorSpace = ctxOptions.colorSpace;
      }
      this.projectors[1] = {
        elem: this.elem,
        ctx: this
      };
      const program = this.ctx.createProgram();
      this.ctx.hint(this.ctx.GENERATE_MIPMAP_HINT, this.ctx.NICEST);
      const tfaExt = this.ctx.getExtension('EXT_texture_filter_anisotropic') || this.ctx.getExtension('MOZ_EXT_texture_filter_anisotropic') || this.ctx.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      const maxAnisotropy = tfaExt ? Math.min(16, this.ctx.getParameter(tfaExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1) : 0;
      this.shadowTexture = this.ctx.createTexture();
      this.ctx.activeTexture(this.ctx.TEXTURE0);
      this.ctx.bindTexture(this.ctx.TEXTURE_2D, this.shadowTexture);
      this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MIN_FILTER, this.ctx.LINEAR);
      this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MAG_FILTER, this.ctx.LINEAR);
      this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_S, this.ctx.CLAMP_TO_EDGE);
      this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_T, this.ctx.CLAMP_TO_EDGE);
      this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.RGBA, 1, 1, 0, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      this.projectorsTexture = [];
      const maxTextures = Math.min(this.ctx.getParameter(this.ctx.MAX_TEXTURE_IMAGE_UNITS) || 8, 16);
      const maxProjectorTextures = maxTextures - 1;
      ProjectorWebGL.subProjectorDimensionMax = this.webGLVersion === 2 ? 3 : 2;
      this.subProjectorsCount = 1;
      const frameFading = Math.round(Math.pow(this.settings.frameFading, 2));
      for (let i = 1; i < ProjectorWebGL.subProjectorDimensionMax && frameFading + 1 > maxProjectorTextures * Math.pow(i, 2); i++) {
        this.subProjectorsCount = Math.pow(i + 1, 2);
      }
      this.projectorsCount = Math.min(frameFading + 1, maxProjectorTextures * this.subProjectorsCount);
      const projectorsTextureCount = Math.ceil(this.projectorsCount / this.subProjectorsCount);
      for (let i = 0; i < projectorsTextureCount; i++) {
        this.projectorsTexture[i] = this.ctx.createTexture();
        this.ctx.activeTexture(this.ctx[`TEXTURE${i + 1}`]);
        this.ctx.bindTexture(this.ctx.TEXTURE_2D, this.projectorsTexture[i]);
        this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MIN_FILTER, this.ctx.LINEAR_MIPMAP_LINEAR);
        this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MAG_FILTER, this.ctx.LINEAR);
        this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_S, this.ctx.CLAMP_TO_EDGE);
        this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_T, this.ctx.CLAMP_TO_EDGE);
        if (this.webGLVersion !== 1) {
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MAX_LEVEL, 16);
        }
        if (maxAnisotropy) {
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, tfaExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAnisotropy);
        }
        this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.RGBA, 1, 1, 0, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        this.ctx.generateMipmap(this.ctx.TEXTURE_2D);
      }
      const vertexShaderSrc = `
      precision lowp float;

      attribute vec2 vPosition;

      attribute vec2 vUV;
      varying vec2 fUV;
      
      void main(void) {
        fUV = vUV;
        gl_Position = vec4(vPosition, 0, 1);
      }
    `.replace(/\n {6}/g, '\n').replace(/ +\n/g, '').replace(/\n+/g, '\n').trim();
      const vertexShader = this.ctx.createShader(this.ctx.VERTEX_SHADER);
      this.ctx.shaderSource(vertexShader, vertexShaderSrc);
      this.ctx.compileShader(vertexShader);
      this.ctx.attachShader(program, vertexShader);
      const fragmentShaderSrc = `
      precision lowp float;
      varying vec2 fUV;
      uniform sampler2D textureSampler[${this.projectorsTexture.length}];
      uniform float fTextureMipmapLevel;
      ${this.projectorsCount > 1 ? `uniform float fTextureOpacity[${this.projectorsCount}];` : ''}
      uniform vec2 fCropOffsetUV;
      uniform vec2 fCropScaleUV;
      uniform sampler2D shadowSampler;
      uniform vec2 fScale;
      uniform vec2 fScaleStep;
      ${this.settings.vibrance !== 100 ? 'uniform float fVibrance;' : ''}

      vec4 multiTexture() {
        vec2 direction = ceil(fUV * 2.) - 1.;
        vec2 iUV = ((direction - fUV) * fScale) / ((direction - .5) * fScaleStep);
        int impreciseI = int(min(iUV[0], iUV[1]));
        for (int preciseI = 0; preciseI < 200; preciseI++) {
          if (preciseI < impreciseI) continue;
          int i = ${this.webGLVersion === 1 ? 'impreciseI' : 'preciseI'};
          vec2 scaledUV = (fUV - .5) * (fScale / (fScale - fScaleStep * vec2(i)));
          vec2 croppedUV = fCropOffsetUV + (scaledUV / fCropScaleUV);
          
          ${(() => {
      if (this.projectorsCount > 1) {
        const subProjectorsDimensionMultiplier = Math.sqrt(this.subProjectorsCount);
        const croppedUvScale = (1 / subProjectorsDimensionMultiplier).toString().padEnd(2, '.');
        return `${new Array(this.subProjectorsCount).fill(undefined).map((_, i) => {
          if (i === 0) return `vec2 uv0 = ${croppedUvScale !== '1.' ? `(croppedUV * ${croppedUvScale})` : 'croppedUV'};`;
          const xIndex = i % subProjectorsDimensionMultiplier;
          const yIndex = Math.floor(i / subProjectorsDimensionMultiplier) % subProjectorsDimensionMultiplier;
          const offsetUVx = (1 / subProjectorsDimensionMultiplier * xIndex).toString().padEnd(2, '.');
          const offsetUVy = (1 / subProjectorsDimensionMultiplier * yIndex).toString().padEnd(2, '.');
          return `vec2 uv${i} = uv0${offsetUVx !== '0.' || offsetUVy !== '0.' ? ` + vec2(${offsetUVx},${offsetUVy})` : ''};`;
        }).join('\n')}`;
      } else {
        return ``;
      }
    })()}

          return ${(() => {
      if (this.projectorsCount > 1) {
        return `${new Array(this.projectorsCount).fill(undefined).map((_, i) => {
          const projectorIndex = Math.floor(i / this.subProjectorsCount);
          const subIndex = i % this.subProjectorsCount;
          return `(fTextureOpacity[${i}] * texture2D(textureSampler[${projectorIndex}], uv${subIndex}, fTextureMipmapLevel))`;
        }).join('\n+ ')};`;
      } else {
        return `texture2D(textureSampler[0], croppedUV, fTextureMipmapLevel);`;
      }
    })()}
        }
        return vec4(0.0, 0.0, 0.0, 1.0);
      }
      
      ${this.settings.vibrance !== 100 ? `
      vec3 rgb2hsv(vec3 c)
      {
          vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
          vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
          vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));

          float d = q.x - min(q.w, q.y);
          float e = 1.0e-10;
          return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
      }

      vec3 hsv2rgb(vec3 c)
      {
          vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
          vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
          return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
      }

      float saturate(float c, float v) {
        float x = c;
        if(v < 0.) {
          x = 1. - c;
        }

        float a = 1. + 5. * (1. - abs(v));
        float y = a * a - x * ( (a * a - 1.) / (a * a) ) - (a - x / a) * (a - x / a);
        float d = y - x;
        y = min(1., x + d * 5.);

        if(v >= 0.) {
          return y;
        } else {
          return 1. - y;
        }
      }
      ` : ''}

      void main(void) {
        vec3 ambientlight = multiTexture().rgb;
        float shadowAlpha = texture2D(shadowSampler, fUV).a;
        ${this.settings.vibrance !== 100 ? `
          if(fVibrance != 0.) {
            vec3 ambientlightHSV = rgb2hsv(ambientlight);
            ambientlightHSV[1] = saturate(ambientlightHSV[1], fVibrance);
            ambientlight = hsv2rgb(ambientlightHSV);
          }
        ` : ''}
        gl_FragColor = vec4(ambientlight, 1. - shadowAlpha);
      }
    `.replace(/\n {6}/g, '\n').replace(/ +\n/g, '').replace(/\n+/g, '\n').trim();
      const fragmentShader = this.ctx.createShader(this.ctx.FRAGMENT_SHADER);
      this.ctx.shaderSource(fragmentShader, fragmentShaderSrc);
      this.ctx.compileShader(fragmentShader);
      this.ctx.attachShader(program, fragmentShader);
      if (this.program) {
        try {
          this.ctx.finish();
          this.ctx.deleteProgram(this.program);
        } catch (ex) {
          console.warn('Failed to delete previous ProjectorWebGL program', ex);
        }
        this.program = undefined;
        this.invalidateShaderCache();
      }
      this.ctx.linkProgram(program);
      const parallelShaderCompileExt = syncCompilation ? undefined : this.ctx.getExtension('KHR_parallel_shader_compile');
      if (parallelShaderCompileExt !== null && parallelShaderCompileExt !== void 0 && parallelShaderCompileExt.COMPLETION_STATUS_KHR) {
        let resolveCompilationPromise;
        this.compilationPromise = new Promise(resolve => resolveCompilationPromise = async () => {
          resolveCompilationPromise = undefined;
          await new Promise(resolve => setTimeout(resolve, 0));
          this.compilationPromise = undefined;
          resolve();
        });
        this.ctx.getProgramParameter(program, parallelShaderCompileExt.COMPLETION_STATUS_KHR);
        await new Promise(resolve => requestAnimationFrame(resolve));
        try {
          let compiled = false;
          while (!compiled) {
            const completionStatus = this.ctx.getProgramParameter(program, parallelShaderCompileExt.COMPLETION_STATUS_KHR);
            if (completionStatus === false) {
              await new Promise(resolve => requestIdleCallback(resolve, {
                timeout: 200
              }));
              await new Promise(resolve => requestAnimationFrame(resolve));
            } else {
              compiled = true;
            }
          }
          if (this.cancelCompilation && compiled) {
            try {
              compiled = false;
              this.ctx.deleteProgram(program);
            } catch (ex) {
              console.warn('Failed to delete new ProjectorWebGL program', ex);
            }
          }
          resolveCompilationPromise();
          if (!compiled) return false;
        } catch (ex) {
          try {
            ex.details = {
              program: program === null || program === void 0 ? void 0 : program.toString(),
              webGLVersion: this.webGLVersion,
              majorPerformanceCaveat: this.majorPerformanceCaveat,
              ctxOptions: this.ctxOptions
            };
          } catch (ex) {
            ex.details = {
              detailsException: ex
            };
          }
          resolveCompilationPromise();
          throw ex;
        }
      }
      const vertexShaderCompiled = this.ctx.getShaderParameter(vertexShader, this.ctx.COMPILE_STATUS);
      const fragmentShaderCompiled = this.ctx.getShaderParameter(fragmentShader, this.ctx.COMPILE_STATUS);
      const programLinked = this.ctx.getProgramParameter(program, this.ctx.LINK_STATUS);
      if (!vertexShaderCompiled || !fragmentShaderCompiled || !programLinked) {
        var _programCompilationEr, _programCompilationEr2, _programCompilationEr3, _programCompilationEr4;
        const programCompilationError = new Error('Program compilation failed');
        programCompilationError.name = 'WebGLError';
        programCompilationError.details = {
          webGLVersion: this.webGLVersion,
          ctxOptions: this.ctxOptions
        };
        try {
          programCompilationError.details = {
            ...programCompilationError.details,
            vertexShaderCompiled,
            vertexShaderInfoLog: this.ctx.getShaderInfoLog(vertexShader),
            fragmentShaderCompiled,
            fragmentShaderInfoLog: this.ctx.getShaderInfoLog(fragmentShader),
            programLinked,
            programInfoLog: this.ctx.getProgramInfoLog(program)
          };
        } catch (ex) {
          programCompilationError.details.getCompiledAndLinkedInfoLogsError = ex;
        }
        try {
          this.ctx.validateProgram(program);
          programCompilationError.details.programValidated = this.ctx.getProgramParameter(program, this.ctx.VALIDATE_STATUS);
          programCompilationError.details.programValidationInfoLog = this.ctx.getProgramInfoLog(program);
        } catch (ex) {
          programCompilationError.details.validateProgramError = ex;
        }
        try {
          const ext = this.ctx.getExtension('WEBGL_debug_shaders');
          if (ext) {
            programCompilationError.details.Ωsources = {
              vertexShader: ext.getTranslatedShaderSource(vertexShader),
              fragmentShader: ext.getTranslatedShaderSource(fragmentShader)
            };
            if (!programCompilationError.details.Ωsources.vertexShader) {
              programCompilationError.details.Ωsources.vertexShaderCode = vertexShaderSrc;
            }
            if (!programCompilationError.details.Ωsources.fragmentShader) {
              programCompilationError.details.Ωsources.fragmentShaderCode = fragmentShaderSrc;
            }
          }
        } catch (ex) {
          programCompilationError.details.debugShadersError = ex;
        }
        try {
          const debugRendererInfo = this.ctx.getExtension('WEBGL_debug_renderer_info');
          programCompilationError.details.gpuVendor = debugRendererInfo !== null && debugRendererInfo !== void 0 && debugRendererInfo.UNMASKED_VENDOR_WEBGL ? this.ctx.getParameter(debugRendererInfo.UNMASKED_VENDOR_WEBGL) : 'unknown';
          programCompilationError.details.gpuRenderer = debugRendererInfo !== null && debugRendererInfo !== void 0 && debugRendererInfo.UNMASKED_RENDERER_WEBGL ? this.ctx.getParameter(debugRendererInfo.UNMASKED_RENDERER_WEBGL) : 'unknown';
        } catch (ex) {
          programCompilationError.details.gpuError = ex;
        }
        if (programCompilationError.details.vertexShaderInfoLog || programCompilationError.details.fragmentShaderInfoLog || programCompilationError.details.getCompiledAndLinkedInfoLogsError || programCompilationError.details.programValidationInfoLog || programCompilationError.details.validateProgramError || (_programCompilationEr = programCompilationError.details.Ωsources) !== null && _programCompilationEr !== void 0 && _programCompilationEr.vertexShader || (_programCompilationEr2 = programCompilationError.details.Ωsources) !== null && _programCompilationEr2 !== void 0 && _programCompilationEr2.vertexShaderCode || (_programCompilationEr3 = programCompilationError.details.Ωsources) !== null && _programCompilationEr3 !== void 0 && _programCompilationEr3.fragmentShader || (_programCompilationEr4 = programCompilationError.details.Ωsources) !== null && _programCompilationEr4 !== void 0 && _programCompilationEr4.fragmentShaderCode || programCompilationError.details.debugShadersError) {
          programCompilationError.name = 'WebGLErrorWithInfoLog';
        }
        throw programCompilationError;
      }
      this.ctx.useProgram(program);
      this.program = program;
      const vUVLoc = this.ctx.getAttribLocation(this.program, 'vUV');
      this.vUVBuffer = this.ctx.createBuffer();
      this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, this.vUVBuffer);
      this.ctx.vertexAttribPointer(vUVLoc, 2, this.ctx.FLOAT, false, 2 * Float32Array.BYTES_PER_ELEMENT, 0);
      this.ctx.enableVertexAttribArray(vUVLoc);
      const vPositionLoc = this.ctx.getAttribLocation(this.program, 'vPosition');
      this.vPositionBuffer = this.ctx.createBuffer();
      this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, this.vPositionBuffer);
      this.ctx.vertexAttribPointer(vPositionLoc, 2, this.ctx.FLOAT, false, 2 * Float32Array.BYTES_PER_ELEMENT, 0);
      this.ctx.enableVertexAttribArray(vPositionLoc);
      const shadowSamplerLoc = this.ctx.getUniformLocation(this.program, 'shadowSampler');
      this.ctx.uniform1i(shadowSamplerLoc, 0);
      const textureSamplerLoc = this.ctx.getUniformLocation(this.program, 'textureSampler');
      this.ctx.uniform1iv(textureSamplerLoc, this.projectorsTexture.map((_, i) => 1 + i));
      this.fTextureMipmapLevelLoc = this.ctx.getUniformLocation(this.program, 'fTextureMipmapLevel');
      this.ctx.uniform1f(this.fTextureMipmapLevelLoc, 0);
      if (this.settings.vibrance !== 100) {
        this.fVibranceLoc = this.ctx.getUniformLocation(this.program, 'fVibrance');
        this.ctx.uniform1f(this.fVibranceLoc, 0);
      }
      this.fScaleLoc = this.ctx.getUniformLocation(this.program, 'fScale');
      this.ctx.uniform2fv(this.fScaleLoc, new Float32Array([1, 1]));
      this.fScaleStepLoc = this.ctx.getUniformLocation(this.program, 'fScaleStep');
      this.ctx.uniform2fv(this.fScaleStepLoc, new Float32Array([1, 1]));
      this.fCropOffsetUVLoc = this.ctx.getUniformLocation(this.program, 'fCropOffsetUV');
      this.ctx.uniform2fv(this.fCropOffsetUVLoc, new Float32Array([0, 0]));
      this.fCropScaleUVLoc = this.ctx.getUniformLocation(this.program, 'fCropScaleUV');
      this.ctx.uniform2fv(this.fCropScaleUVLoc, new Float32Array([0, 0]));
      if (this.projectorsCount > 1) {
        this.fTextureOpacityLoc = this.ctx.getUniformLocation(this.program, 'fTextureOpacity');
        this.ctx.uniform1fv(this.fTextureOpacityLoc, new Float32Array(Array(this.projectorsCount).fill(0)));
      }
      this.invalidateShaderCache();
      this.updateCtx();
      return true;
    }
    rescale(scales, lastScale, projectorSize, crop, settings) {
      var _scales$, _scales$2, _scales$3, _scales$4;
      if (this.shadow) {
        this.shadow.rescale(lastScale, projectorSize, settings);
      }
      this.scaleStep = {
        x: ((_scales$ = scales[2]) === null || _scales$ === void 0 ? void 0 : _scales$.x) - ((_scales$2 = scales[1]) === null || _scales$2 === void 0 ? void 0 : _scales$2.x),
        y: ((_scales$3 = scales[2]) === null || _scales$3 === void 0 ? void 0 : _scales$3.y) - ((_scales$4 = scales[1]) === null || _scales$4 === void 0 ? void 0 : _scales$4.y)
      };
      this.scale = lastScale;
      this.scalesLength = scales.length;
      this.crop = crop;
      const width = Math.floor(projectorSize.w * this.scale.x);
      const height = Math.floor(projectorSize.h * this.scale.y);
      if (this.elem) {
        this.elem.width = width;
        this.elem.height = height;
      }
      this.blurCanvasScale = settings.blur2 > 1 ? 2 : 1;
      const blurPx = settings.blur2 * (this.height / 512) * 1.275;
      const blurRadius = 2.64;
      this.blurBound = Math.max(1, Math.ceil(blurPx * blurRadius));
      if (this.blurCanvas) {
        const blurCanvasWidth = width + this.blurBound * 2;
        const blurCanvasHeight = height + this.blurBound * 2;
        const scaledWidth = Math.floor(blurCanvasWidth / this.blurCanvasScale);
        const scaledHeight = Math.floor(blurCanvasHeight / this.blurCanvasScale);
        if (this.blurCanvas.width !== scaledWidth) this.blurCanvas.width = scaledWidth;
        if (this.blurCanvas.height !== scaledHeight) this.blurCanvas.height = scaledHeight;
        this.blurCanvas.style.transform = `scale(${this.scale.x + this.blurBound * 2 / projectorSize.w}, ${this.scale.y + this.blurBound * 2 / projectorSize.h})`;
      }
      if (this.blurCtx) {
        this.blurCtx.filter = `blur(${blurPx / this.blurCanvasScale}px)`;
      }
      this.updateCtx();
    }
    async updateVibrance() {
      const hadVibranceFilter = this.fVibrance !== undefined;
      const hasVibranceFilter = this.settings.vibrance !== 100;
      if (hasVibranceFilter === hadVibranceFilter) return true;
      return await this.initCtx();
    }
    updateCtx() {
      var _this$fScale, _this$scale, _this$fScale2, _this$scale2, _this$fScaleStep, _this$scaleStep, _this$fScaleStep2, _this$scaleStep2;
      if (this.ctxIsInvalid || this.lost) return;
      if (this.settings.vibrance !== 100) {
        let vibrance = this.settings.vibrance / 100 - 1;
        vibrance = (vibrance < 0 ? -1 : 1) * (1 - Math.pow(1 - Math.abs(vibrance), 3));
        const fVibranceChanged = this.fVibrance !== vibrance;
        if (fVibranceChanged) {
          this.fVibrance = vibrance;
          this.ctx.uniform1f(this.fVibranceLoc, this.fVibrance);
        }
      }
      const fScaleChanged = ((_this$fScale = this.fScale) === null || _this$fScale === void 0 ? void 0 : _this$fScale.x) !== ((_this$scale = this.scale) === null || _this$scale === void 0 ? void 0 : _this$scale.x) || ((_this$fScale2 = this.fScale) === null || _this$fScale2 === void 0 ? void 0 : _this$fScale2.y) !== ((_this$scale2 = this.scale) === null || _this$scale2 === void 0 ? void 0 : _this$scale2.y);
      if (fScaleChanged) {
        var _this$fScale3, _this$fScale4;
        this.fScale = this.scale;
        this.ctx.uniform2fv(this.fScaleLoc, new Float32Array([(_this$fScale3 = this.fScale) === null || _this$fScale3 === void 0 ? void 0 : _this$fScale3.x, (_this$fScale4 = this.fScale) === null || _this$fScale4 === void 0 ? void 0 : _this$fScale4.y]));
      }
      const fScaleStepChanged = ((_this$fScaleStep = this.fScaleStep) === null || _this$fScaleStep === void 0 ? void 0 : _this$fScaleStep.x) !== ((_this$scaleStep = this.scaleStep) === null || _this$scaleStep === void 0 ? void 0 : _this$scaleStep.x) || ((_this$fScaleStep2 = this.fScaleStep) === null || _this$fScaleStep2 === void 0 ? void 0 : _this$fScaleStep2.y) !== ((_this$scaleStep2 = this.scaleStep) === null || _this$scaleStep2 === void 0 ? void 0 : _this$scaleStep2.y);
      if (fScaleStepChanged) {
        var _this$fScaleStep3, _this$fScaleStep4;
        this.fScaleStep = this.scaleStep;
        this.ctx.uniform2fv(this.fScaleStepLoc, new Float32Array([(_this$fScaleStep3 = this.fScaleStep) === null || _this$fScaleStep3 === void 0 ? void 0 : _this$fScaleStep3.x, (_this$fScaleStep4 = this.fScaleStep) === null || _this$fScaleStep4 === void 0 ? void 0 : _this$fScaleStep4.y]));
      }
      const crop = this.crop || [0, 0, 0, 0];
      const cL = crop[0] || 0;
      const cT = crop[1] || 0;
      const cR = crop.length >= 4 ? (crop[2] || 0) : cL;
      const cB = crop.length >= 4 ? (crop[3] || 0) : cT;
      const nextCrop = [cL, cT, cR, cB];
      const fCropChanged = nextCrop.some((val, i) => val !== (this.fCrop || [undefined, undefined, undefined, undefined])[i]);
      if (fCropChanged) {
        this.fCrop = nextCrop;
        const wFrac = Math.max(0.1, 1 - cL - cR);
        const hFrac = Math.max(0.1, 1 - cT - cB);
        const fCropScaleUV = [1 / wFrac, 1 / hFrac];
        const fCropOffsetUV = [cL + wFrac / 2, cT + hFrac / 2];
        this.ctx.uniform2fv(this.fCropOffsetUVLoc, new Float32Array(fCropOffsetUV));
        this.ctx.uniform2fv(this.fCropScaleUVLoc, new Float32Array(fCropScaleUV));
      }
      if (this.projectorsCount > 1) {
        var _this$fTextureOpacity2;
        const fTextureOpacityChanged = this.projectorsCount > 1 && !(((_this$fTextureOpacity2 = this.fTextureOpacity) === null || _this$fTextureOpacity2 === void 0 ? void 0 : _this$fTextureOpacity2.length) === this.projectorsCount);
        if (fTextureOpacityChanged) {
          const easing = x => x * x;
          this.fTextureOpacity = new Array(this.projectorsCount).fill(undefined).map((_, i) => easing((i + 1) / this.projectorsCount)).map((e, i, list) => !i ? e : e - list[i - 1]);
        }
      }
      this.ctx.activeTexture(this.ctx.TEXTURE0);
      this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.ALPHA, this.ctx.ALPHA, this.ctx.UNSIGNED_BYTE, this.shadow.elem);
      this.ctx.activeTexture(this.ctx.TEXTURE1);
      if (!this.viewport || this.viewport.width !== this.ctx.drawingBufferWidth || this.viewport.height !== this.ctx.drawingBufferHeight) {
        this.viewport = {
          width: this.ctx.drawingBufferWidth,
          height: this.ctx.drawingBufferHeight
        };
        this.ctx.viewport(0, 0, this.ctx.drawingBufferWidth, this.ctx.drawingBufferHeight);
      }
      if (!this.cropped) {
        this.updateCrop();
      }
      if (!this.vPosition || !this.vUV) {
        this.updatePositionAndUvCoordinates();
      }
    }
    updateCrop() {
      var _this$ambientlight, _videoRect, _videoRect2;
      if (this.ctxIsInvalid || this.lost || !this.blurCanvas || !((_this$ambientlight = this.ambientlight) !== null && _this$ambientlight !== void 0 && _this$ambientlight.videoContainerElem)) return;
      const videoBoundingElem = this.ambientlight.shouldStyleVideoParentElem ? this.ambientlight.videoContainerElem : this.ambientlight.videoElem;
      if (!videoBoundingElem) return;
      let videoRect = videoBoundingElem.getBoundingClientRect();
      if (!((_videoRect = videoRect) !== null && _videoRect !== void 0 && _videoRect.width) || !((_videoRect2 = videoRect) !== null && _videoRect2 !== void 0 && _videoRect2.height)) return;
      const canvasRect = this.blurCanvas.getBoundingClientRect();
      if (!(canvasRect !== null && canvasRect !== void 0 && canvasRect.width) || !(canvasRect !== null && canvasRect !== void 0 && canvasRect.height)) return;
      const blurScale = canvasRect.height / this.blurCanvas.height;
      const blurSize = this.blurBound * blurScale;
      const windowRect = {
        left: -blurSize,
        top: -window.scrollY - blurSize,
        right: window.innerWidth + blurSize,
        bottom: window.innerHeight + blurSize
      };
      const canvasRectCenter = {
        x: canvasRect.left + canvasRect.width / 2,
        y: canvasRect.top + canvasRect.height / 2
      };
      const cropRect = {
        left: Math.max(canvasRect.left, windowRect.left),
        top: Math.max(canvasRect.top, windowRect.top),
        right: Math.min(canvasRect.right, windowRect.right),
        bottom: Math.min(canvasRect.bottom, windowRect.bottom + (this.settings.fixedPosition ? 0 : 100))
      };
      const cropPerc = {
        left: (canvasRectCenter.x - cropRect.left) / (canvasRectCenter.x - canvasRect.left),
        top: (canvasRectCenter.y - cropRect.top) / (canvasRectCenter.y - canvasRect.top),
        right: (cropRect.right - canvasRectCenter.x) / (canvasRect.right - canvasRectCenter.x),
        bottom: this.atTop || this.settings.fixedPosition ? (cropRect.bottom - canvasRectCenter.y) / (canvasRect.bottom - canvasRectCenter.y) : 1
      };
      const crop = {
        t: Math.max(0, cropPerc.top.toFixed(4)),
        r: Math.max(0, cropPerc.right.toFixed(4)),
        b: -Math.max(0, cropPerc.bottom.toFixed(4)),
        l: -Math.max(0, cropPerc.left.toFixed(4))
      };
      videoRect = this.settings.fixedPosition && !this.atTop ? {
        left: canvasRectCenter.x,
        top: canvasRectCenter.y,
        right: canvasRectCenter.x,
        bottom: canvasRectCenter.y
      } : {
        left: videoRect.left + blurSize,
        top: videoRect.top + blurSize,
        right: videoRect.right - blurSize,
        bottom: videoRect.bottom - blurSize
      };
      const cutPerc = {
        left: (canvasRectCenter.x - videoRect.left) / (canvasRectCenter.x - canvasRect.left),
        top: (canvasRectCenter.y - videoRect.top) / (canvasRectCenter.y - canvasRect.top),
        right: (videoRect.right - canvasRectCenter.x) / (canvasRect.right - canvasRectCenter.x),
        bottom: (videoRect.bottom - canvasRectCenter.y) / (canvasRect.bottom - canvasRectCenter.y)
      };
      const cut = {
        t: Math.min(Math.max(0, cutPerc.top.toFixed(4)), crop.t),
        r: Math.min(Math.max(0, cutPerc.right.toFixed(4)), crop.r),
        b: -Math.min(Math.max(0, cutPerc.bottom.toFixed(4)), -crop.b),
        l: -Math.min(Math.max(0, cutPerc.left.toFixed(4)), -crop.l)
      };
      this.updatePositionAndUvCoordinates(crop, cut);
      this.cropped = true;
    }
    updatePositionAndUvCoordinates(crop = {
      t: 1,
      r: 1,
      b: -1,
      l: -1
    }, cut = {
      t: 0,
      r: 0,
      b: 0,
      l: 0
    }) {
      const vPosition = [crop.l, crop.b, crop.r, crop.b, cut.r, cut.b, crop.l, crop.b, cut.r, cut.b, cut.l, cut.b, crop.r, crop.t, crop.r, crop.b, cut.r, cut.t, crop.r, crop.b, cut.r, cut.b, cut.r, cut.t, crop.l, crop.t, cut.r, cut.t, cut.l, cut.t, crop.l, crop.t, crop.r, crop.t, cut.r, cut.t, crop.l, crop.t, crop.l, crop.b, cut.l, cut.t, crop.l, crop.b, cut.l, cut.b, cut.l, cut.t];
      if (JSON.stringify(this.vPosition) === JSON.stringify(vPosition)) return;
      this.vPosition = vPosition;
      this.ctx.clear(this.ctx.COLOR_BUFFER_BIT);
      this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, this.vPositionBuffer);
      this.ctx.bufferData(this.ctx.ARRAY_BUFFER, new Float32Array(this.vPosition), this.ctx.STATIC_DRAW);
      this.vUV = this.vPosition.map((p, i) => ((i % 2 == 0 ? p : -p) + 1) / 2);
      this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, this.vUVBuffer);
      this.ctx.bufferData(this.ctx.ARRAY_BUFFER, new Float32Array(this.vUV), this.ctx.STATIC_DRAW);
    }
    clearRect() {
      var _this$shadow2;
      this.invalidateShaderCache();
      if ((_this$shadow2 = this.shadow) !== null && _this$shadow2 !== void 0 && _this$shadow2.elem) {
        this.shadow.elem.width = 1;
      }
      if (this.ctx && !this.ctx.isContextLost() && this.program) {
        this.ctx.activeTexture(this.ctx.TEXTURE0);
        this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.RGBA, 1, 1, 0, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        for (let i = 0; i < this.projectorsTexture.length; i++) {
          this.ctx.activeTexture(this.ctx[`TEXTURE${i + 1}`]);
          this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.RGBA, 1, 1, 0, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
          this.ctx.generateMipmap(this.ctx.TEXTURE_2D);
        }
        this.ctx.clear(this.ctx.COLOR_BUFFER_BIT);
      }
      if (this.blurCtx && (!this.blurCtx.isContextLost || !this.blurCtx.isContextLost())) {
        this.blurCtx.clearRect(0, 0, this.blurCanvas.width, this.blurCanvas.height);
      }
    }
    get ctxIsInvalid() {
      const invalid = !this.ctx || this.ctx.isContextLost() || !this.program || !this.blurCtx || this.blurCtx.isContextLost && this.blurCtx.isContextLost();
      if (invalid && !this.ctxIsInvalidWarned && !this.program) {
        this.ctxIsInvalidWarned = true;
        console.log(`ProjectorWebGL context is lost`);
      }
      return invalid;
    }
  }
  ProjectorWebGL.subProjectorDimensionMax = 3;

  class WebGLOffscreenCanvas {
    constructor(width, height, ambientlight, settings) {
      if (typeof OffscreenCanvas !== 'undefined') {
        this.canvas = new OffscreenCanvas(width, height);
      } else {
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
      }
      this.canvas._getContext = this.canvas.getContext;
      this.canvas.getContext = async (type, options = {}) => {
        if (type === '2d') {
          this.canvas.ctx = this.ctx = this.canvas.ctx || (await new WebGLContext(this.canvas, type, options, ambientlight, settings));
        } else {
          this.canvas.ctx = this.ctx = this.canvas._getContext(type, options);
        }
        return this.ctx;
      };
      return this.canvas;
    }
  }
  class WebGLContext {
    constructor(canvas, type, options, ambientlight, settings) {
      this.lostCount = 0;
      this.webglcontextcreationerrors = [];
      this.clearRect = () => {
        if (this.ctxIsInvalid || this.lost) return;
        this.ctx.activeTexture(this.ctx['TEXTURE0']);
        this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.RGBA, 1, 1, 0, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        this.ctx.clear(this.ctx.COLOR_BUFFER_BIT | this.ctx.DEPTH_BUFFER_BIT);
        this.clearPreviousRect();
      };
      this.clearPreviousRect = () => {
        if (!this.settings.flickerReduction || !this.fPreviousClearedLoc || this.fPreviousCleared === 1) return;
        this.ctx.activeTexture(this.ctx['TEXTURE1']);
        this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.RGBA, 1, 1, 0, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        this.ctx.activeTexture(this.ctx['TEXTURE0']);
        this.ctx.uniform1f(this.fPreviousClearedLoc, 1);
        this.fPreviousCleared = 1;
      };
      this.defaultScale = new Float32Array([-1, 1, -1, -1, 1, -1, 1, 1]);
      this._cachedScale = new Float32Array([-1, 1, -1, -1, 1, -1, 1, 1]);
      this._cachedScaleX = 1;
      this._cachedScaleY = 1;
      this.drawImage = (src, srcX, srcY, srcWidth, srcHeight, destX, destY, destWidth, destHeight) => {
        if (this.ctxIsInvalid || this.lost) return;
        const internalFormat = this.ctx.RGBA;
        const format = this.ctx.RGBA;
        const formatType = this.ctx.UNSIGNED_BYTE;
        if (destX === undefined) {
          destX = srcX;
          destWidth = srcWidth;
          destHeight = srcHeight;
          srcX = 0;
          srcY = 0;
          srcWidth = undefined;
          srcHeight = undefined;
        }
        srcWidth = srcWidth || src.videoWidth || src.width;
        srcHeight = srcHeight || src.videoHeight || src.height;
        destWidth = destWidth || this.ctx.drawingBufferWidth;
        destHeight = destHeight || this.ctx.drawingBufferHeight;
        const scaleX = 1 + srcX / srcWidth * 2;
        const scaleY = 1 + srcY / srcHeight * 2;
        if (scaleX !== this.scaleX || scaleY !== this.scaleY) {
          this.ctx.bufferData(this.ctx.ARRAY_BUFFER, this.getCachedScale(scaleX, scaleY), this.ctx.STATIC_DRAW);
          this.scaleX = scaleX;
          this.scaleY = scaleY;
        }
        const resolutionChanged = !this.viewport || this.viewport.width !== destWidth || this.viewport.height !== destHeight;
        if (resolutionChanged) {
          this.ctx.viewport(0, 0, destWidth, destHeight);
          this.viewport = {
            width: destWidth,
            height: destHeight
          };
        }
        const mipmapLevel = 1;
        if (mipmapLevel !== this.fMipmapLevel) {
          this.fMipmapLevel = mipmapLevel;
          this.ctx.uniform1f(this.fMipmapLevelLoc, mipmapLevel);
        }
        let start = this.settings.showResolutions ? performance.now() : undefined;
        this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, internalFormat, format, formatType, src);
        if (this.webGLVersion !== 1) {
          this.ctx.generateMipmap(this.ctx.TEXTURE_2D);
        }
        if (this.settings.showResolutions) this.loadTime = performance.now() - start;
        if (this.settings.showResolutions) start = performance.now();
        this.ctx.drawArrays(this.ctx.TRIANGLE_FAN, 0, 4);
        if (this.settings.flickerReduction && this.fPreviousClearedLoc && this.fPreviousCleared === 1) {
          this.fPreviousCleared = 0;
          this.ctx.uniform1f(this.fPreviousClearedLoc, 0);
        }
        if (this.settings.flickerReduction) {
          this.ctx.activeTexture(this.ctx['TEXTURE1']);
          this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, internalFormat, format, formatType, this.canvas);
          if (this.webGLVersion !== 1) {
            this.ctx.generateMipmap(this.ctx.TEXTURE_2D);
          }
          this.ctx.activeTexture(this.ctx['TEXTURE0']);
        }
        if (resolutionChanged) {
          this.checkForDrawErrors();
        }
        if (this.settings.showResolutions) this.drawTime = performance.now() - start;
      };
      this.drawErrors = [];
      this.checkForDrawErrors = () => {
        var _this$program;
        const webGLError = this.ctx.getError();
        if (webGLError === this.ctx.NO_ERROR) {
          this.drawErrors.length = 0;
          this.setWarning('');
          return;
        }
        this.viewport = undefined;
        const error = new AmbientlightError(`WebGL error: ${webGLErrorToString(webGLError)}`, {
          program: (_this$program = this.program) === null || _this$program === void 0 ? void 0 : _this$program.toString(),
          webGLVersion: this.webGLVersion,
          ctxOptions: this.ctxOptions
        });
        error.name = 'WebGLDrawError';
        this.drawErrors.push(error);
        if (this.drawErrors.length < 3) {
          console.warn(error);
          this.ambientlight.setDrawWarning(error);
          return;
        }
        error.details.previousErrors = this.drawErrors.slice(0, -1);
        throw error;
      };
      this.getImageDataBuffers = [];
      this.getImageDataBuffersIndex = 0;
      this.getImageData = (x = 0, y = 0, width = this.ctx.drawingBufferWidth, height = this.ctx.drawingBufferHeight) => {
        if (this.ctxIsInvalid || this.lost) return;
        if (this.getImageDataBuffersIndex > 9) {
          this.getImageDataBuffersIndex = 0;
        } else {
          this.getImageDataBuffersIndex++;
        }
        let buffer = this.getImageDataBuffers[this.getImageDataBuffersIndex];
        const bufferLength = width * height * 4;
        if (!buffer) {
          this.getImageDataBuffers[this.getImageDataBuffersIndex] = buffer = {
            data: new Uint8Array(bufferLength)
          };
        } else if (buffer.data.length !== bufferLength) {
          buffer.data = new Uint8Array(bufferLength);
        }
        buffer.width = width - x;
        buffer.height = height - y;
        this.ctx.readPixels(x, y, width, height, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, buffer.data);
        return buffer;
      };
      this.isContextLost = () => {
        return !this.ctx || this.ctx.isContextLost();
      };
      return async function WebGLContextConstructor() {
        this.ambientlight = ambientlight;
        this.settings = settings;
        this.setWarning = settings.setWarning;
        this.canvas = canvas;
        this.canvas.addEventListener('webglcontextlost', wrapErrorHandler(function webGLContextLost(event) {
          event.preventDefault();
          this.lost = true;
          this.lostCount++;
          this.viewport = undefined;
          this.scaleX = undefined;
          this.scaleY = undefined;
          this.program = undefined;
          console.log(`WebGLContext lost (${this.lostCount})`);
          this.setWebGLWarning('restore');
        }.bind(this)), false);
        this.canvas.addEventListener('webglcontextrestored', wrapErrorHandler(async function webGLContextRestored() {
          if (this.lostCount >= 3) {
            console.error('WebGLContext was lost 3 times. The current restoration has been aborted to prevent an infinite restore loop.');
            this.setWebGLWarning('3 times restore');
            return;
          }
          await new Promise(resolve => requestAnimationFrame(resolve));
          if (!(await this.initCtx())) return;
          if (this.ctx && !this.ctx.isContextLost()) {
            var _this$ambientlight$pr, _this$ambientlight$pr2;
            this.lost = false;
            if (!((_this$ambientlight$pr = this.ambientlight.projector) !== null && _this$ambientlight$pr !== void 0 && _this$ambientlight$pr.lost) && !((_this$ambientlight$pr2 = this.ambientlight.projector) !== null && _this$ambientlight$pr2 !== void 0 && _this$ambientlight$pr2.blurLost)) this.setWarning('');
          } else {
            console.error(`WebGLContext restore failed (${this.lostCount})`);
            this.setWebGLWarning('restore');
          }
        }.bind(this)), false);
        this.canvas.addEventListener('webglcontextcreationerror', wrapErrorHandler(function webGLContextCreationError(e) {
          this.webglcontextcreationerrors.push({
            message: e.statusMessage || '?',
            time: performance.now(),
            webGLVersion: this.webGLVersion
          });
        }.bind(this)), false);
        this.options = options;
        await this.initCtx();
        this.initializedTime = performance.now();
        return this;
      }.bind(this)();
    }
    setWebGLWarning(action = 'restore') {
      this.setWarning(`Failed to ${action} the WebGL renderer from a GPU crash.${canvasWebGLCrashTips}`);
    }
    async initCtx(syncCompilation = false) {
      if (this.program) {
        try {
          this.ctx.finish();
          this.ctx.deleteProgram(this.program);
        } catch (ex) {
          console.warn('Failed to delete previous WebGLContext program', ex);
        }
        this.program = undefined;
      }
      if (!this.ctx) {
        this.ctxOptions = {
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: false,
          depth: false,
          antialias: false,
          desynchronized: true,
          ...this.options
        };
        this.webGLVersion = 2;
        this.ctx = await this.canvas.getContext('webgl2', this.ctxOptions);
        if (!this.ctx) {
          this.webGLVersion = 1;
          this.ctx = await this.canvas.getContext('webgl', this.ctxOptions);
          if (!this.ctx) {
            this.webGLVersion = undefined;
            await new Promise(resolve => setTimeout(resolve, 1000));
            const errors = this.webglcontextcreationerrors;
            this.webglcontextcreationerrors = [];
            let lastErrorMessage = '';
            for (const error of errors) {
              const duplicate = error.message === lastErrorMessage;
              lastErrorMessage = error.message;
              if (duplicate) error.message = '"';
            }
            throw new AmbientlightError(`WebGLContext creation failed: ${lastErrorMessage}`, errors);
          }
        }
      }
      if (this.isContextLost()) return;
      if ('drawingBufferColorSpace' in this.ctx && 'unpackColorSpace' in this.ctx) {
        this.ctx.drawingBufferColorSpace = ctxOptions.colorSpace;
      }
      let flickerReductionDifference;
      if (this.settings.flickerReduction) {
        flickerReductionDifference = (118 - this.settings.flickerReduction) / 118;
      }
      const vertexShaderSrc = `
      precision lowp float;
      attribute vec2 vPosition;
      attribute vec2 vUV;
      varying vec2 fUV;
      
      void main(void) {
        fUV = vUV;
        gl_Position = vec4(vPosition, 0, 1);
      }
    `.replace(/\n {6}/g, '\n').replace(/ +\n/g, '').replace(/\n+/g, '\n').trim();
      const fragmentShaderSrc = `
      precision lowp float;
      varying vec2 fUV;
      uniform sampler2D textureSampler[${this.settings.flickerReduction ? 2 : 1}];
      uniform float fMipmapLevel;
      ${this.settings.flickerReduction ? 'uniform float fPreviousCleared;' : ''}
      
      void main(void) {
        ${this.settings.flickerReduction ? `
        vec4 currentColor = texture2D(textureSampler[0], fUV${this.webGLVersion !== 1 ? ', fMipmapLevel' : ''});
        if(fPreviousCleared < .5) {
          vec4 previousColor = texture2D(textureSampler[1], fUV${this.webGLVersion !== 1 ? ', fMipmapLevel' : ''});
          
          float difference = abs(
            (currentColor.r * .213 + currentColor.g * .715 + currentColor.b * .072) - 
            (previousColor.r * .213 + previousColor.g * .715 + previousColor.b * .072)
          );
          float percentage = 1.;
          percentage = min(1., (1. - (difference * difference * difference)) * ${flickerReductionDifference.toFixed(3)});
          gl_FragColor = currentColor * percentage + previousColor * (1. - percentage);
          return;
        }
        ` : ''}
        gl_FragColor = texture2D(textureSampler[0], fUV${this.webGLVersion !== 1 ? ', fMipmapLevel' : ''});
      }
    `.replace(/\n {6}/g, '\n').replace(/ +\n/g, '').replace(/\n+/g, '\n').trim();
      const vertexShader = this.ctx.createShader(this.ctx.VERTEX_SHADER);
      const fragmentShader = this.ctx.createShader(this.ctx.FRAGMENT_SHADER);
      this.ctx.shaderSource(vertexShader, vertexShaderSrc);
      this.ctx.shaderSource(fragmentShader, fragmentShaderSrc);
      this.ctx.compileShader(vertexShader);
      this.ctx.compileShader(fragmentShader);
      const program = this.ctx.createProgram();
      this.ctx.attachShader(program, vertexShader);
      this.ctx.attachShader(program, fragmentShader);
      this.ctx.linkProgram(program);
      const parallelShaderCompileExt = syncCompilation ? undefined : this.ctx.getExtension('KHR_parallel_shader_compile');
      if (parallelShaderCompileExt !== null && parallelShaderCompileExt !== void 0 && parallelShaderCompileExt.COMPLETION_STATUS_KHR) {
        this.ctx.getProgramParameter(program, parallelShaderCompileExt.COMPLETION_STATUS_KHR);
        await new Promise(resolve => requestAnimationFrame(resolve));
        try {
          let compiled = false;
          while (!compiled) {
            const completionStatus = this.ctx.getProgramParameter(program, parallelShaderCompileExt.COMPLETION_STATUS_KHR);
            if (completionStatus === false) {
              await new Promise(resolve => requestIdleCallback(resolve, {
                timeout: 200
              }));
              await new Promise(resolve => requestAnimationFrame(resolve));
            } else {
              compiled = true;
            }
          }
          if (!compiled) return;
        } catch (ex) {
          ex.details = {};
          try {
            ex.details = {
              program: program === null || program === void 0 ? void 0 : program.toString(),
              webGLVersion: this.webGLVersion,
              ctxOptions: this.ctxOptions
            };
          } catch (ex) {
            ex.details = {
              detailsException: ex
            };
          }
          throw ex;
        }
      }
      const vertexShaderCompiled = this.ctx.getShaderParameter(vertexShader, this.ctx.COMPILE_STATUS);
      const fragmentShaderCompiled = this.ctx.getShaderParameter(fragmentShader, this.ctx.COMPILE_STATUS);
      const programLinked = this.ctx.getProgramParameter(program, this.ctx.LINK_STATUS);
      if (!vertexShaderCompiled || !fragmentShaderCompiled || !programLinked) {
        var _programCompilationEr, _programCompilationEr2, _programCompilationEr3, _programCompilationEr4;
        const programCompilationError = new Error('Program compilation failed');
        programCompilationError.name = 'WebGLError';
        programCompilationError.details = {
          webGLVersion: this.webGLVersion,
          ctxOptions: this.ctxOptions
        };
        try {
          programCompilationError.details = {
            ...programCompilationError.details,
            vertexShaderCompiled,
            vertexShaderInfoLog: this.ctx.getShaderInfoLog(vertexShader),
            fragmentShaderCompiled,
            fragmentShaderInfoLog: this.ctx.getShaderInfoLog(fragmentShader),
            programLinked,
            programInfoLog: this.ctx.getProgramInfoLog(program)
          };
        } catch (ex) {
          programCompilationError.details.getCompiledAndLinkedInfoLogsError = ex;
        }
        try {
          this.ctx.validateProgram(program);
          programCompilationError.details.programValidated = this.ctx.getProgramParameter(program, this.ctx.VALIDATE_STATUS);
          programCompilationError.details.programValidationInfoLog = this.ctx.getProgramInfoLog(program);
        } catch (ex) {
          programCompilationError.details.validateProgramError = ex;
        }
        try {
          const ext = this.ctx.getExtension('WEBGL_debug_shaders');
          if (ext) {
            programCompilationError.details.Ωsources = {
              vertexShader: ext.getTranslatedShaderSource(vertexShader),
              fragmentShader: ext.getTranslatedShaderSource(fragmentShader)
            };
            if (!programCompilationError.details.Ωsources.vertexShader) {
              programCompilationError.details.Ωsources.vertexShaderCode = vertexShaderSrc;
            }
            if (!programCompilationError.details.Ωsources.fragmentShader) {
              programCompilationError.details.Ωsources.fragmentShaderCode = fragmentShaderSrc;
            }
          }
        } catch (ex) {
          programCompilationError.details.debugShadersError = ex;
        }
        try {
          const debugRendererInfo = this.ctx.getExtension('WEBGL_debug_renderer_info');
          programCompilationError.details.gpuVendor = debugRendererInfo !== null && debugRendererInfo !== void 0 && debugRendererInfo.UNMASKED_VENDOR_WEBGL ? this.ctx.getParameter(debugRendererInfo.UNMASKED_VENDOR_WEBGL) : 'unknown';
          programCompilationError.details.gpuRenderer = debugRendererInfo !== null && debugRendererInfo !== void 0 && debugRendererInfo.UNMASKED_RENDERER_WEBGL ? this.ctx.getParameter(debugRendererInfo.UNMASKED_RENDERER_WEBGL) : 'unknown';
        } catch (ex) {
          programCompilationError.details.gpuError = ex;
        }
        if (programCompilationError.details.vertexShaderInfoLog || programCompilationError.details.fragmentShaderInfoLog || programCompilationError.details.getCompiledAndLinkedInfoLogsError || programCompilationError.details.programValidationInfoLog || programCompilationError.details.validateProgramError || (_programCompilationEr = programCompilationError.details.Ωsources) !== null && _programCompilationEr !== void 0 && _programCompilationEr.vertexShader || (_programCompilationEr2 = programCompilationError.details.Ωsources) !== null && _programCompilationEr2 !== void 0 && _programCompilationEr2.vertexShaderCode || (_programCompilationEr3 = programCompilationError.details.Ωsources) !== null && _programCompilationEr3 !== void 0 && _programCompilationEr3.fragmentShader || (_programCompilationEr4 = programCompilationError.details.Ωsources) !== null && _programCompilationEr4 !== void 0 && _programCompilationEr4.fragmentShaderCode || programCompilationError.details.debugShadersError) {
          programCompilationError.name = 'WebGLErrorWithInfoLog';
        }
        throw programCompilationError;
      }
      this.ctx.useProgram(program);
      this.program = program;
      this.fMipmapLevelLoc = this.ctx.getUniformLocation(this.program, 'fMipmapLevel');
      const vUVBuffer = this.ctx.createBuffer();
      this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, vUVBuffer);
      this.ctx.bufferData(this.ctx.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 1, 1, 1, 0]), this.ctx.STATIC_DRAW);
      const vUVLoc = this.ctx.getAttribLocation(this.program, 'vUV');
      this.ctx.vertexAttribPointer(vUVLoc, 2, this.ctx.FLOAT, false, 2 * Float32Array.BYTES_PER_ELEMENT, 0);
      this.ctx.enableVertexAttribArray(vUVLoc);
      const vPositionBuffer = this.ctx.createBuffer();
      this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, vPositionBuffer);
      this.ctx.bufferData(this.ctx.ARRAY_BUFFER, new Float32Array([-1, 1, -1, -1, 1, -1, 1, 1]), this.ctx.STATIC_DRAW);
      const vPositionLoc = this.ctx.getAttribLocation(this.program, 'vPosition');
      this.ctx.vertexAttribPointer(vPositionLoc, 2, this.ctx.FLOAT, false, 2 * Float32Array.BYTES_PER_ELEMENT, 0);
      this.ctx.enableVertexAttribArray(vPositionLoc);
      this.textures = [];
      for (let i = 0; i < (this.settings.flickerReduction ? 2 : 1); i++) {
        const texture = this.ctx.createTexture();
        this.ctx.activeTexture(this.ctx[`TEXTURE${i}`]);
        this.ctx.bindTexture(this.ctx.TEXTURE_2D, texture);
        this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MAG_FILTER, this.ctx.LINEAR);
        if (this.webGLVersion == 1) {
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MIN_FILTER, this.ctx.LINEAR);
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_S, this.ctx.CLAMP_TO_EDGE);
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_T, this.ctx.CLAMP_TO_EDGE);
        } else {
          this.ctx.hint(this.ctx.GENERATE_MIPMAP_HINT, this.ctx.NICEST);
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MAX_LEVEL, 8);
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_MIN_FILTER, this.ctx.LINEAR_MIPMAP_LINEAR);
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_S, this.ctx.MIRRORED_REPEAT);
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, this.ctx.TEXTURE_WRAP_T, this.ctx.MIRRORED_REPEAT);
        }
        const tfaExt = this.ctx.getExtension('EXT_texture_filter_anisotropic') || this.ctx.getExtension('MOZ_EXT_texture_filter_anisotropic') || this.ctx.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
        if (tfaExt) {
          const max = this.ctx.getParameter(tfaExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1;
          this.ctx.texParameteri(this.ctx.TEXTURE_2D, tfaExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, max));
        }
        this.ctx.texImage2D(this.ctx.TEXTURE_2D, 0, this.ctx.RGBA, 1, 1, 0, this.ctx.RGBA, this.ctx.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        this.textures.push(texture);
      }
      this.ctx.activeTexture(this.ctx['TEXTURE0']);
      const textureSamplerLoc = this.ctx.getUniformLocation(this.program, 'textureSampler');
      this.ctx.uniform1iv(textureSamplerLoc, this.textures.map((_, i) => i));
      if (this.settings.flickerReduction) {
        this.fPreviousClearedLoc = this.ctx.getUniformLocation(this.program, 'fPreviousCleared');
        this.ctx.uniform1f(this.fPreviousClearedLoc, 1);
        this.fPreviousCleared = 1;
      } else {
        this.fPreviousClearedLoc = undefined;
        this.fPreviousCleared = undefined;
      }
      return true;
    }
    getCachedScale(x, y) {
      if (this._cachedScaleX !== x || this._cachedScaleY !== y) {
        this._cachedScale = new Float32Array([-x, y, -x, -y, x, -y, x, y]);
        this._cachedScaleX = x;
        this._cachedScaleY = y;
      }
      return this._cachedScale;
    }
    get ctxIsInvalid() {
      const invalid = this.isContextLost() || !this.program;
      if (invalid && !this.ctxIsInvalidWarned && !this.program) {
        this.ctxIsInvalidWarned = true;
        console.log('WebGLContext is lost');
      }
      return invalid;
    }
  }

  const workerCode = function () {
    class SafeOffscreenCanvas {
      constructor(width, height, pixelated) {
        if (typeof OffscreenCanvas !== 'undefined') {
          return new OffscreenCanvas(width, height);
        } else {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          if (pixelated) {
            canvas.style.imageRendering = 'pixelated';
          }
          return canvas;
        }
      }
    }
    let canvas;
    let ctx;
    const getStoryboardPageImageDatas = async (storyboard, page) => {
      const url = storyboard.baseUrl.replace('$M', page);
      const response = await fetch(url);
      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob);
      if (!canvas) {
        canvas = new SafeOffscreenCanvas(bitmap.width, bitmap.height);
        ctx = canvas.getContext('2d', {
          willReadFrequently: true
        });
      } else if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
      }
      ctx.drawImage(bitmap, 0, 0);
      const imageDatas = [];
      for (let yi = 0; yi < storyboard.y; yi++) {
        for (let xi = 0; xi < storyboard.x; xi++) {
          const i = storyboard.x * storyboard.y * page + storyboard.x * yi + xi;
          if (i >= storyboard.images) break;
          imageDatas.push(ctx.getImageData(xi * storyboard.width, yi * storyboard.height, storyboard.width, storyboard.height));
        }
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return imageDatas;
    };
    const getImageDataDifference = (image1, image2) => {
      const diffs = [];
      for (let i = 0; i < image1.data.length; i += 4) {
        diffs.push(0.2126 * Math.max(0, Math.abs(image1.data[i] / 255 - image2.data[i] / 255) - 0.03) + 0.7152 * Math.max(0, Math.abs(image1.data[i + 1] / 255 - image2.data[i + 1] / 255) - 0.03) + 0.0722 * Math.max(0, Math.abs(image1.data[i + 2] / 255 - image2.data[i + 2] / 255) - 0.03));
      }
      let diffSum = 0;
      for (let diff of diffs) {
        diffSum += diff;
      }
      const diff = diffSum / diffs.length;
      return diff;
    };
    const getStoryboardPageDifferences = imageDatas => {
      const diffs = [];
      for (let i = 1; i < imageDatas.length; i++) {
        diffs.push(getImageDataDifference(imageDatas[i - 1], imageDatas[i]));
      }
      return diffs;
    };
    const getAverageVideoFramesDifference = async storyboard => {
      let pages = (storyboard.images - 1) / (storyboard.x * storyboard.y);
      if (pages > 3) {
        if (pages % Math.floor(pages) >= 0.67) pages -= 1;
        pages = Math.floor(pages);
      } else {
        pages = Math.ceil(pages);
      }
      const secondPage = pages > 3 ? Math.min(1, pages) : 0;
      const middlePage = Math.floor((pages - 1) / 2);
      const secondlastPage = pages > 4 ? pages - 2 : pages - 1;
      const secondPageImageDatasPromise = getStoryboardPageImageDatas(storyboard, secondPage);
      const middlePageImageDatasPromise = middlePage > secondPage && middlePage < secondlastPage ? getStoryboardPageImageDatas(storyboard, middlePage) : [];
      const secondlastPageImageDatasPromise = secondlastPage >= middlePage ? getStoryboardPageImageDatas(storyboard, secondlastPage) : [];
      const secondPageImageDatas = await secondPageImageDatasPromise;
      const middlePageImageDatas = await middlePageImageDatasPromise;
      const secondlastPageImageDatas = await secondlastPageImageDatasPromise;
      const imageDatas = [...secondPageImageDatas, ...middlePageImageDatas, ...secondlastPageImageDatas];
      const differences = getStoryboardPageDifferences(imageDatas);
      const averageDifference = differences.reduce((diffs, diff) => diffs + diff, 0) / differences.length;
      return averageDifference;
    };
    this.onmessage = async e => {
      if (e.data === false) {
        this.postMessage(false);
        return;
      }
      const id = e.data.id;
      const baseUrl = e.data.storyboard.baseUrl;
      try {
        const difference = await getAverageVideoFramesDifference(e.data.storyboard);
        this.postMessage({
          id,
          baseUrl,
          difference
        });
      } catch (ex) {
        this.postMessage({
          id,
          baseUrl,
          error: ex
        });
      }
    };
  };
  const getStoryboard = format => {
    const [baseUrl, _1, _2, sb] = format.split('|').map(i => i === null || i === void 0 ? void 0 : i.split('#'));
    if (!(baseUrl !== null && baseUrl !== void 0 && baseUrl.length) || !((sb === null || sb === void 0 ? void 0 : sb.length) > 7)) return;
    const decodedBaseUrl = `${baseUrl[0].replace('$L', '2').replace('$N', sb[6])}&sigh=${decodeURIComponent(sb[7])}`;
    const width = Math.round(parseInt(sb[0], 10) / 10) * 10;
    const height = Math.round(parseInt(sb[1], 10) / 10) * 10;
    return {
      baseUrl: decodedBaseUrl,
      width,
      height,
      images: parseInt(sb[2], 10),
      x: parseInt(sb[3], 10),
      y: parseInt(sb[4], 10)
    };
  };
  let worker;
  let workerMessageId = 0;
  let lastDifference = {
    baseUrl: undefined,
    value: 1
  };
  let onMessagePromise;
  let nextGetIsWaiting = false;
  const getAverageVideoFramesDifference = async format => {
    if (onMessagePromise) {
      nextGetIsWaiting = true;
      while (onMessagePromise) {
        await onMessagePromise;
      }
      nextGetIsWaiting = false;
    }
    const storyboard = await getStoryboard(format);
    if (!storyboard) return;
    const alreadyCalculated = lastDifference.baseUrl === storyboard.baseUrl;
    if (alreadyCalculated) return lastDifference.value;
    if (!worker) {
      worker = await workerFromCode(workerCode);
    }
    workerMessageId++;
    const id = workerMessageId;
    const stack = new Error().stack;
    onMessagePromise = new Promise(function onMessagePromise(resolve, reject) {
      worker.onerror = err => {
        if (!(err instanceof Error)) {
          const details = err;
          err = new Error(`static-image-detection-worker.js: ${err.message ?? 'Unknown error'}`);
          err.details = details;
        }
        reject(err);
      };
      worker.onmessage = function onMessage(e) {
        try {
          if (e.data.id !== workerMessageId) return;
          if (e.data.error) {
            var _e$data$error$stack;
            if ((_e$data$error$stack = e.data.error.stack) !== null && _e$data$error$stack !== void 0 && _e$data$error$stack.replace) {
              var _e$data$error$stack2;
              e.data.error.stack = (_e$data$error$stack2 = e.data.error.stack) === null || _e$data$error$stack2 === void 0 ? void 0 : _e$data$error$stack2.replace(/blob:.+?:\/.+?:/g, 'extension://scripts/static-image-detection-worker.js:');
            }
            appendErrorStack(stack, e.data.error);
            throw e.data.error;
          }
          lastDifference = {
            baseUrl: e.data.baseUrl,
            value: e.data.difference
          };
          resolve(e.data.difference);
        } catch (ex) {
          reject(ex);
        }
      }.bind(this);
    }.bind(window));
    worker.postMessage({
      id,
      storyboard
    });
    const difference = await onMessagePromise;
    onMessagePromise = undefined;
    return nextGetIsWaiting ? undefined : difference;
  };
  const cancelGetAverageVideoFramesDifference = () => {
    workerMessageId++;
  };

  const origin = 'https://www.youtube.com';
  const extensionId = 'youtube-ambient-light-extension';
  const isSameWindowMessage = event => event.source === window && event.origin === origin;

  class InjectedScript {
    constructor() {
      this.globalListener = void 0;
      this.listeners = [];
      this.addMessageListener = (type, handler) => {
        if (!this.globalListener) {
          this.globalListener = wrapErrorHandler(function injectedScriptMessageListenerGlobal(event) {
            if (!event.detail || typeof event.detail !== 'string') return;
            const detail = JSON.parse(event.detail);
            if (!isSameWindowMessage || (detail === null || detail === void 0 ? void 0 : detail.injectedScript) !== extensionId || !(detail !== null && detail !== void 0 && detail.type)) return;
            for (const listener of this.listeners) {
              listener(detail);
            }
          }.bind(this), true);
          document.addEventListener('ytal-message', this.globalListener);
        }
        const listener = wrapErrorHandler(function injectedScriptMessageListener(detail) {
          if (detail.type !== type) return;
          handler(detail === null || detail === void 0 ? void 0 : detail.message);
        }.bind(this), true);
        this.listeners.push(listener);
        return listener;
      };
      this.removeMessageListener = listener => {
        const index = this.listeners.indexOf(listener);
        if (index !== -1) {
          this.listeners.splice(index, 1);
        }
        if (this.globalListener && this.listeners.length === 0) {
          document.removeEventListener('ytal-message', this.globalListener);
          this.globalListener = undefined;
        }
      };
      this.receiveMessage = (type, timeout = 3000) => new Promise(function receiveMessagePromise(resolve, reject) {
        try {
          const receivedMessage = function reveicedMessage(message) {
            clearTimeout(timeoutId);
            injectedScript.removeMessageListener(changedListener);
            resolve(message);
          }.bind(this);
          const receiveMessageTimeout = function receiveMessageTimeout() {
            console.warn(`Never received a response message for "${type}" after ${timeout}ms`);
            receivedMessage();
          }.bind(this);
          const timeoutId = setTimeout(receiveMessageTimeout, timeout);
          const changedListener = injectedScript.addMessageListener(type, receivedMessage);
        } catch (ex) {
          reject(ex);
        }
      });
      this.postAndReceiveMessage = async (type, message, timeout) => {
        const receiveMessagePromise = this.receiveMessage(type, timeout);
        this.postMessage(type, message);
        return await receiveMessagePromise;
      };
    }
    postMessage(type, message) {
      const event = new CustomEvent('ytal-message', {
        detail: JSON.stringify({
          type,
          message,
          contentScript: extensionId
        })
      });
      return document.dispatchEvent(event);
    }
  }
  const injectedScript = new InjectedScript();

  const THEME_LIGHT = -1;
  const THEME_DEFAULT = 0;
  const THEME_DARK = 1;
  class Theming {
    constructor(ambientlight) {
      this.ambientlight = ambientlight;
      this.settings = ambientlight.settings;
      this.liveChatIframe = null;
      this.isDarkTheme = () => document.documentElement.getAttribute('dark') != null;
      this.shouldBeDarkTheme = () => this.isDarkTheme();
      this.updateTheme = () => {};
    }
    initListeners() {}
  }

  class Stats {
    constructor(ambientlight) {
      this.ambientlight = ambientlight;
      this.settings = ambientlight.settings;
    }
    initElems() {}
    hide() {}
    update() {}
    receiveVideoFrametimes() {}
    receiveAnimationFrametimes() {}
    addVideoFrametimes() {}
    addAmbientFrametimes() {}
    addBarDetectionDuration() {}
    updateBarDetectionInfo() {}
    updateBarDetectionImage() {}
    async updateBarDetectionResult() {}
  }
  const proceduralNoiseCache = new Map();
  const getProceduralNoiseDataUrl = level => {
    const normalizedLevel = level === 3 ? 3 : level === 2 ? 2 : 1;
    if (proceduralNoiseCache.has(normalizedLevel)) {
      return proceduralNoiseCache.get(normalizedLevel);
    }
    if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') {
      return '';
    }
    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function' || typeof canvas.toDataURL !== 'function') {
      return '';
    }
    const size = 128;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof ctx.createImageData !== 'function' || typeof ctx.putImageData !== 'function') {
      return '';
    }
    const imageData = ctx.createImageData(size, size);
    const pixels = new Uint8ClampedArray(size * size * 4);
    const raw = new Uint8Array(size * size);
    const imul = Math.imul;
    let state = (0x6d2b79f5 ^ imul(normalizedLevel, 0x85ebca6b)) >>> 0;
    for (let i = 0; i < raw.length; i++) {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = imul(state ^ (state >>> 15), 1 | state);
      t = (t + imul(t ^ (t >>> 7), 61 | t)) ^ t;
      raw[i] = ((t ^ (t >>> 14)) >>> 24) & 255;
    }
    const mask = size - 1;
    const alpha = normalizedLevel === 3 ? 8 : normalizedLevel === 2 ? 5 : 3;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      const up = ((y - 1) & mask) * size;
      const down = ((y + 1) & mask) * size;
      for (let x = 0; x < size; x++) {
        const center = raw[row + x];
        const neighbors = (raw[row + ((x - 1) & mask)] + raw[row + ((x + 1) & mask)] + raw[up + x] + raw[down + x]) >> 2;
        const rawLuma = center + ((center - neighbors) >> 1);
        const luma = rawLuma < 0 ? 0 : rawLuma > 255 ? 255 : rawLuma;
        const offset = (row + x) << 2;
        pixels[offset] = luma;
        pixels[offset + 1] = luma;
        pixels[offset + 2] = luma;
        pixels[offset + 3] = alpha;
      }
    }
    imageData.data.set(pixels);
    ctx.putImageData(imageData, 0, 0);
    const dataUrl = canvas.toDataURL('image/png');
    const cssUrl = dataUrl ? `url("${dataUrl}")` : '';
    if (cssUrl) {
      proceduralNoiseCache.set(normalizedLevel, cssUrl);
    }
    return cssUrl;
  };
  class Ambientlight {
    constructor(videoElem, ytdAppElem, ytdWatchElem, mastheadElem) {
      this.innerStrength = 2;
      this.lastUpdateSizesChanged = 0;
      this.averageVideoFramesDifference = 1;
      this.videoOffset = {};
      this.srcVideoOffset = {};
      this.videoScale = 100;
      this.isHidden = true;
      this.isOnVideoPage = true;
      this.showedCompareWarning = false;
      this.getImageDataAllowed = true;
      this.catchedErrors = [];
      this.atTop = true;
      this.p = null;
      this.view = undefined;
      this.immersiveTheater = false;
      this.isFullscreen = false;
      this.isFillingFullscreen = false;
      this.isVideoHiddenOnWatchPage = false;
      this.isVrVideo = false;
      this.isHdr = false;
      this.isControlledByAnotherExtension = false;
      this.lastUpdateStatsTime = 0;
      this.updateStatsInterval = 1000;
      this.frameCountHistory = 4000;
      this.videoFrameCount = 0;
      this.displayFrameRate = 0;
      this.videoFrameRate = 0;
      this.ambientlightFrameCount = 0;
      this.ambientlightFrameRate = 0;
      this.ambientlightVideoDroppedFrameCount = 0;
      this.previousFrameTime = 0;
      this.previousDrawTime = 0;
      this.clearTime = 0;
      this.shouldDrawDirectlyFromVideoElem = () => this.enableMozillaBugReadPixelsWorkaround && this.projector.webGLVersion === 2;
      this.waitForPageload = async () => {
        if (this.settings.enabled && !this.settings.prioritizePageLoadSpeed || !this.videoElem || !isWatchPageUrl()) return;
        if (this.videoElem.readyState < 3) {
          await new Promise(resolve => {
            if (!(this.videoElem.readyState < 3)) {
              resolve();
              return;
            }
            const handleCanPlay = () => {
              off(this.videoElem, 'canplay', handleCanPlay);
              resolve();
            };
            on(this.videoElem, 'canplay', handleCanPlay);
          });
          await new Promise(resolve => requestIdleCallback(resolve, {
            timeout: 1000
          }));
        } else {
          await new Promise(resolve => requestIdleCallback(resolve, {
            timeout: 2000
          }));
        }
        if (document.visibilityState === 'hidden') {
          await new Promise(resolve => raf(resolve));
        }
      };
      this.lastVideoElemSrc = '';
      this.initVideoIfSrcChanged = async () => {
        if (this.lastVideoElemSrc === this.videoElem.src) {
          return false;
        }
        this.lastVideoElemSrc = this.videoElem.src;
        await this.start();
        return true;
      };
      this.resetAverageVideoFramesDifference = () => {
        var _this$chromiumBugVide;
        cancelGetAverageVideoFramesDifference();
        this.averageVideoFramesDifference = 1;
        this.settings.updateAverageVideoFramesDifferenceInfo();
        if ((_this$chromiumBugVide = this.chromiumBugVideoJitterWorkaround) !== null && _this$chromiumBugVide !== void 0 && _this$chromiumBugVide.update) this.chromiumBugVideoJitterWorkaround.update();
      };
      this.calculateAverageVideoFramesDifference = async () => {
        if (!this.settings.energySaver || !this.videoPlayerElem) return;
        try {
          var _this$chromiumBugVide2;
          const format = await injectedScript.postAndReceiveMessage('player-storyboard-format');
          if (!format) return;
          const difference = await getAverageVideoFramesDifference(format);
          if (difference === undefined) return;
          this.averageVideoFramesDifference = difference;
          this.settings.updateAverageVideoFramesDifferenceInfo();
          if ((_this$chromiumBugVide2 = this.chromiumBugVideoJitterWorkaround) !== null && _this$chromiumBugVide2 !== void 0 && _this$chromiumBugVide2.update) this.chromiumBugVideoJitterWorkaround.update();
        } catch (ex) {
          if (!['InvalidStateError', 'SecurityError'].includes(ex === null || ex === void 0 ? void 0 : ex.name) && !isNetworkError(ex)) {
            SentryReporter.captureException(ex);
          }
        }
      };
      this.handleVideoError = () => {
        this.handleVideoErrorTimeout = undefined;
        this.initVideoListeners();
        if (!this.videoElem.paused) {
          this.videoListeners.playing();
        }
      };
      this.ytScalingBaseKeywords = ['yt:crop=', 'yt:stretch='];
      this.updateKeywordsToPreventTheaterScaling = () => {
        try {
          var _document$head$queryS;
          let keywords = ((_document$head$queryS = document.head.querySelector('meta[name="keywords"]')) === null || _document$head$queryS === void 0 ? void 0 : _document$head$queryS.content) ?? '';
          if (!this.ytScalingBaseKeywords.some(baseKeyword => keywords.includes(baseKeyword))) return;
          keywords = keywords.split(', ');
          if (this.settings.enabled) {
            keywords = keywords.filter(keyword => !this.ytScalingBaseKeywords.some(baseKeyword => keyword.startsWith(baseKeyword)));
          }
          keywords = keywords.join(',');
          injectedScript.postMessage('video-player-update-video-data-keywords', keywords);
        } catch (ex) {
          SentryReporter.captureException(ex);
        }
      };
      this.updateVideoPlayerSize = async () => {
        if (this.videoPlayerSetSizePromise) {
          await this.videoPlayerSetSizePromise;
          return;
        }
        await injectedScript.postAndReceiveMessage('video-player-set-size');
      };
      this.updateIsVideoHiddenOnWatchPage = () => {
        var _this$thumbnailOverla, _this$thumbnailOverla2;
        const classList = this.videoPlayerElem.classList;
        const hidden = classList.contains('ended-mode') || classList.contains('unstarted-mode') && !(((_this$thumbnailOverla = this.thumbnailOverlayElem) === null || _this$thumbnailOverla === void 0 ? void 0 : (_this$thumbnailOverla2 = _this$thumbnailOverla.style) === null || _this$thumbnailOverla2 === void 0 ? void 0 : _this$thumbnailOverla2.display) !== '');
        if (this.isVideoHiddenOnWatchPage === hidden) return false;
        this.isVideoHiddenOnWatchPage = hidden;
        this.sizesInvalidated = true;
        return true;
      };
      this.delayResizes = true;
      this.resizeDurationThreshold = 300;
      this.resizeDurations = [this.resizeDurationThreshold, this.resizeDurationThreshold, this.resizeDurationThreshold, this.resizeDurationThreshold];
      this.resizeAfterFrames = 0;
      this.resize = wrapErrorHandler(async (afterFrames = 0) => {
        if (!this.settings.enabled || !this.isOnVideoPage || this.pendingStart) {
          this.resizeAfterFrames = 0;
          if (this.scheduledResize) cancelAnimationFrame(this.scheduledResize);
          this.scheduledResize = undefined;
          return;
        }
        this.delayResizes = this.delayResizes || this.videoPlayerResizeFromFullscreen || this.videoPlayerResizeToFullscreen;
        this.resizeAfterFrames = this.delayResizes ? Math.max(this.resizeAfterFrames, afterFrames) : 0;
        if (this.scheduledResize) return;
        if (this.resizeAfterFrames === 0) {
          this.sizesInvalidated = true;
          const start = performance.now();
          await this.optionalFrame();
          requestIdleCallback(() => this.measureResizeDuration(start), {
            timeout: 1000
          });
        }
        this.scheduledResize = raf(() => {
          this.scheduledResize = undefined;
          if (this.resizeAfterFrames === 0) return;
          this.resizeAfterFrames--;
          this.resize();
        });
      });
      this.measureResizeDuration = start => {
        const duration = Math.min(1000, performance.now() - start);
        this.resizeDurations.push(duration);
        if (this.resizeDurations.length > 4) this.resizeDurations.splice(0, 1);
        const averageDuration = this.resizeDurations.reduce((a, b) => a + b) / this.resizeDurations.length;
        this.delayResizes = averageDuration >= this.resizeDurationThreshold;
      };
      this.handleDocumentVisibilityChange = async () => {
        if (this.handlePageVisibilityTimeout) {
          clearTimeout(this.handlePageVisibilityTimeout);
          this.handlePageVisibilityTimeout = undefined;
        }
        const isPageHidden = document.visibilityState === 'hidden';
        if (!this.settings.enabled || !this.isOnVideoPage) {
          this.isPageHidden = isPageHidden;
          return;
        }
        if (this.isPageHidden === isPageHidden) return;
        this.isPageHidden = isPageHidden;
        if (isPageHidden) {
          this.pageHiddenTime = performance.now();
          this.cancelScheduledRequestVideoFrame();
          this.checkIfNeedToHideVideoOverlay();
          this.buffersCleared = true;
          this.sizesChanged = true;
          this.handlePageVisibilityTimeout = setTimeout$1(function handlePageVisibility() {
            this.handlePageVisibilityTimeout = undefined;
            this.pageHiddenClearTime = performance.now();
            this.clear();
          }.bind(this), 3000);
        } else {
          this.pageShownTime = performance.now();
          await this.theming.updateTheme();
          await this.optionalFrame();
        }
      };
      this.handleKeyDown = () => {};
      this.handleVideoFocus = () => {
        if (!this.settings.enabled || !this.isOnVideoPage || !this.ytdAppElem) return;
        const startTop = this.view === VIEW_FULLSCREEN ? this.ytdAppElem.scrollTop : window.scrollY;
        raf(function handleVideoFocusRaf() {
          const endTop = this.ytdAppElem.scrollTop ;
          if (startTop === endTop) return;
          if (this.view === VIEW_FULLSCREEN) {
            this.ytdAppElem.scrollTop = startTop;
          } else {
            window.scrollTo(window.scrollX, startTop);
          }
        }.bind(this));
      };
      this.onKeyPressed = async () => {};
      this.getContentElem = () => this.ytdAppElem ? this.ytdAppElem.querySelector('#content.ytd-app') : this.videoPlayerElem;
      this.initProjector = async () => {
        if (this.settings.webGL) {
          try {
            this.projector = await new ProjectorWebGL(this, this.projectorListElem, this.initProjectorListeners, this.settings);
          } catch (ex) {
            this.projector = undefined;
            if (!this.settings.webGLCrashDate) {
              SentryReporter.captureException(ex);
            } else {
              console.log(ex);
              if (ex !== null && ex !== void 0 && ex.details) console.log(ex.details);
            }
            this.settings.handleWebGLCrash();
          }
        }
        if (!this.projector) {
          this.projector = new Projector2d(this, this.projectorListElem, this.initProjectorListeners, this.settings);
        }
        this.initProjectorListeners();
      };
      this.initProjectorListeners = () => {
        this.isAmbientlightHiddenOnWatchPage = false;
        if (this.ambientlightObserver) {
          this.ambientlightObserver.disconnect();
        }
        if (!this.ambientlightObserver) {
          this.ambientlightObserver = new IntersectionObserver(wrapErrorHandler(async entries => {
            for (const entry of entries) {
              this.isAmbientlightHiddenOnWatchPage = entry.intersectionRatio === 0;
              if (this.isAmbientlightHiddenOnWatchPage) continue;
              await this.optionalFrame();
            }
          }, true), {
            threshold: 0.0001
          });
        }
        this.ambientlightObserver.observe(this.projector.boundaryElem);
      };
      this.getView = () => {
        if (!this.settings.enabled) return VIEW_DISABLED;
        if (!document.contains(this.videoPlayerElem)) return VIEW_DETACHED;
        if (document.fullscreenElement || this.videoPlayerElem.classList.contains('ytp-fullscreen')) return VIEW_FULLSCREEN;
        if (this.videoPlayerElem.classList.contains('ytp-player-minimized')) return VIEW_POPUP;
        if (this.ytdWatchElemFromVideo ? this.ytdWatchElemFromVideo.getAttribute('theater') != null : this.playerTheaterContainerElemFromVideo) {
          return VIEW_THEATER;
        }
        return VIEW_SMALL;
      };
      this.initVR = () => {
        if (getBrowser() === 'Firefox') {
          this.settings.setWarning('Ambient light does not support VR videos', false, false);
        } else {
          this.vrVideoElem = this.videoPlayerElem.querySelector('.webgl canvas');
          this.vrVideoElem.dataset.ytalElem = 'vr-video';
          this.nextVrFrameListener = injectedScript.addMessageListener('next-vr-frame', this.drawVR);
          injectedScript.postMessage('init-vr-video');
        }
        this.settings.updateVisibility();
      };
      this.disposeVR = () => {
        if (this.nextVrFrameListener) {
          injectedScript.removeMessageListener(this.nextVrFrameListener);
          this.nextVrFrameListener = undefined;
        }
        injectedScript.postMessage('dispose-vr-video');
        this.vrVideoElem = undefined;
        if (getBrowser() === 'Firefox') {
          this.settings.setWarning();
        }
        this.settings.updateVisibility();
      };
      this.drawVR = () => {
        this.nextFrame();
      };
      this.updateView = async (skipUpdateImmersiveMode = false) => {
        var _this$videoPlayerElem, _this$videoPlayerElem2, _this$videoElem;
        const isVrVideo = (_this$videoPlayerElem = this.videoPlayerElem) === null || _this$videoPlayerElem === void 0 ? void 0 : (_this$videoPlayerElem2 = _this$videoPlayerElem.classList) === null || _this$videoPlayerElem2 === void 0 ? void 0 : _this$videoPlayerElem2.contains('ytp-webgl-spherical');
        if (isVrVideo != this.isVrVideo) {
          this.isVrVideo = isVrVideo;
          this.sizesChanged = true;
        }
        if (!isVrVideo && this.vrVideoElem) this.disposeVR();
        const wasControlledByAnotherExtension = this.isControlledByAnotherExtension;
        this.isControlledByAnotherExtension = document.body.classList.contains('efyt-mini-player') || ((_this$videoElem = this.videoElem) === null || _this$videoElem === void 0 ? void 0 : _this$videoElem.classList.contains('stefanvdvideotop'));
        if (wasControlledByAnotherExtension !== this.isControlledByAnotherExtension) {
          this.sizesChanged = true;
        }
        const view = this.getView();
        if (this.view === view) return false;
        this.view = view;
        if (!skipUpdateImmersiveMode) await this.updateImmersiveMode();
        const isFullscreen = view == VIEW_FULLSCREEN;
        const fullscreenChanged = isFullscreen !== this.isFullscreen;
        this.isFullscreen = isFullscreen;
        this.updateFixedStyle();
        this.settings.updateVisibility();
        if (fullscreenChanged && this.settings.enabled && this.isOnVideoPage) {
          this.videoPlayerResizeFromFullscreen = !this.isFullscreen;
          this.videoPlayerResizeToFullscreen = this.isFullscreen;
        }
        const fullscreenElemChanged = document.fullscreenElement !== this.fullscreenElem;
        this.fullscreenElem = document.fullscreenElement;
        if (fullscreenChanged || fullscreenElemChanged) {
          if (this.isFullscreen) {
            this.appendElemToFullscreenElem();
          } else {
            this.appendElemToContentElem();
          }
        }
        if (!skipUpdateImmersiveMode) {
          raf(() => this.updateVideoPlayerSize());
        }
        return true;
      };
      this.isInEnabledView = () => {
        const enableInViews = this.settings.enableInViews;
        const enabledInView = {
          [VIEW_SMALL]: enableInViews <= 2,
          [VIEW_THEATER]: enableInViews === 0 || enableInViews >= 2 && enableInViews <= 4,
          [VIEW_FULLSCREEN]: enableInViews === 0 || enableInViews >= 4
        }[this.view] || false;
        if (isEmbedPageUrl()) {
          return this.settings.enableInEmbed && (this.view !== VIEW_FULLSCREEN || enabledInView);
        }
        const enabledInPictureInPicture = this.settings.enableInPictureInPicture || !this.videoIsPictureInPicture;
        return enabledInView && enabledInPictureInPicture;
      };
      this.updatedSizesChanged = false;
      this.onNextFrame = async function onNextFrame(compose) {
        if (!this.scheduledNextFrame) return;
        this.scheduledNextFrame = false;
        if (this.videoElem.ended) return;
        this.displayFrameTime = compose;
        this.displayFrameCount++;
        if (this.settings.showFrametimes && this.settings.frameSync !== FRAMESYNC_VIDEOFRAMES) {
          const presentedFrames = this.getVideoFrameCount();
          if (this.settings.frameSync === FRAMESYNC_DISPLAYFRAMES || this.settings.frameBlending || this.previousPresentedFrames !== presentedFrames) {
            this.stats.receiveAnimationFrametimes(compose, presentedFrames);
          }
          this.previousPresentedFrames = presentedFrames;
        }
        if (this.settings.framerateLimit || this.limitFramerateToSaveEnergy()) {
          await this.onNextLimitedFrame(compose);
        } else {
          await this.nextFrame(compose);
          this.nextFrameTime = undefined;
        }
      }.bind(this);
      this.onNextFrameWrapped = wrapErrorHandler(this.onNextFrame);
      this.scheduleNextFrameDelayed = () => requestAnimationFrame(this.onNextFrameWrapped);
      this.onNextLimitedFrame = async compose => {
        const time = performance.now();
        const limitBefore = this.getRealFramerateLimit();
        const intervalBefore = limitBefore > 0 ? 1000 / limitBefore : 0;
        const jitterTolerance = intervalBefore > 0 ? Math.min(2.5, intervalBefore * 0.15) : 0;
        if (this.nextFrameTime && intervalBefore > 0 && !this.buffersCleared && !this.sizesChanged && !this.sizesInvalidated) {
          if (this.settings.frameSync === FRAMESYNC_VIDEOFRAMES && !this.videoIsHidden) {
            if (this.nextFrameTime - jitterTolerance > time && this.videoFrameCallbackReceived) {
              this.videoFrameCallbackReceived = false;
            }
            if (!this.videoFrameCallbackReceived) {
              this.scheduleNextFrame();
              return;
            }
          } else if (this.nextFrameTime - jitterTolerance > time) {
            this.scheduleNextFrame();
            return;
          }
        }
        const ambientlightFrameCount = this.ambientlightFrameCount;
        await this.nextFrame(compose);
        if (this.ambientlightFrameCount <= ambientlightFrameCount) {
          return;
        }
        const realFramerateLimit = this.getRealFramerateLimit();
        if (realFramerateLimit > 0) {
          const interval = 1000 / realFramerateLimit;
          this.nextFrameTime = (this.nextFrameTime && Math.abs(time - this.nextFrameTime) < interval * 1.5)
            ? (this.nextFrameTime + interval)
            : (time + interval);
        } else {
          this.nextFrameTime = undefined;
        }
      };
      this.averageVideoFramesDifference5SecondsThreshold = 0.002;
      this.averageVideoFramesDifference1SecondThreshold = 0.0175;
      this.getRealFramerateLimit = () => {
        if (this.limitFramerateToSaveEnergy()) {
          if (this.averageVideoFramesDifference < this.averageVideoFramesDifference5SecondsThreshold) return 0.2;
          if (this.averageVideoFramesDifference < this.averageVideoFramesDifference1SecondThreshold) return 1;
        }
        const frameFading = this.settings.frameFading ? Math.round(Math.pow(this.settings.frameFading, 2)) : 0;
        const frameFadingMax = 15 * Math.pow(ProjectorWebGL.subProjectorDimensionMax, 2) - 1;
        const realFramerateLimit = this.settings.webGL && frameFading > frameFadingMax ? Math.max(1, frameFadingMax / (frameFading || 1) * this.settings.framerateLimit) : this.settings.framerateLimit;
        return realFramerateLimit;
      };
      this.isBarDetectionWarmingUp = () => {
        if (!this.barDetection || this.isVrVideo || this.barDetection.warmupRuns >= 3) return false;
        const hWarm = this.settings.detectHorizontalBarSizeEnabled && this.barDetection.history.top.length < 2;
        const vWarm = this.settings.detectVerticalBarSizeEnabled && this.barDetection.history.left.length < 2;
        return hWarm || vWarm;
      };
      this.limitFramerateToSaveEnergy = () => this.averageVideoFramesDifference < this.averageVideoFramesDifference1SecondThreshold && !this.sizesInvalidated && !this.buffersCleared && !this.isBarDetectionWarmingUp() && this.videoElem.currentTime > 5 && this.videoElem.currentTime < this.videoElem.duration - 5;
      this.canScheduleNextFrame = () => !(!this.settings.enabled || !this.isOnVideoPage || this.isPageHidden || document.hidden || this.isVrVideo && this.vrVideoElem || this.pendingStart || this.videoElem.ended || this.videoElem.paused || this.videoElem.seeking || this.isVideoHiddenOnWatchPage || this.isAmbientlightHiddenOnWatchPage);
      this.optionalFrame = async (fromSettingChange = false) => {
        if (!this.initializedTime || !this.settings.enabled || !this.isOnVideoPage || this.pendingStart || this.resizeAfterFrames > 0 || this.videoElem.ended || !this.videoElem.paused && !this.videoElem.seeking && this.scheduledNextFrame || !fromSettingChange && this.isVrVideo && this.vrVideoElem) return;
        await this.nextFrame();
      };
      this.nextFrame = async compose => {
        try {
          var _results, _results2;
          const frameTimes = this.settings.showFrametimes ? {
            frameStart: performance.now()
          } : {};
          this.delayedUpdateSizesChanged = false;
          if (this.p && this.sizesInvalidated) {
            this.updateSizesChanged();
          }
          if (!this.p || this.sizesChanged) {
            if (!(await this.updateSizes())) return;
          } else {
            this.delayedUpdateSizesChanged = true;
          }
          let results = {};
          if (this.settings.showFrametimes) {
            this.stats.addVideoFrametimes(frameTimes, compose);
            frameTimes.drawStart = performance.now();
          }
          if (!this.settings.webGL || this.getImageDataAllowed) {
            results = (await this.drawAmbientlight(compose)) || {};
          }
          if (this.settings.showFrametimes) frameTimes.drawEnd = performance.now();
          this.scheduleNextFrame();
          if ((_results = results) !== null && _results !== void 0 && _results.detectBarSize) {
            await this.scheduleBarSizeDetection();
          }
          if (this.settings.frameSync === FRAMESYNC_DISPLAYFRAMES || (_results2 = results) !== null && _results2 !== void 0 && _results2.hasNewFrame || this.settings.frameBlending) {
            this.stats.addAmbientFrametimes(frameTimes);
          }
          if (this.afterNextFrameIdleCallback || !this.settings.videoOverlayEnabled && !(this.delayedUpdateSizesChanged && performance.now() - this.lastUpdateSizesChanged > 2000) && !(performance.now() - this.lastUpdateStatsTime > this.updateStatsInterval)) return;
          this.afterNextFrameIdleCallback = requestIdleCallback(this.afterNextFrame, {
            timeout: 1000 / 30
          });
        } catch (ex) {
          this.setDrawWarning(ex);
          if (this.catchedErrors[ex.name]) {
            console.error(ex);
            return;
          }
          this.catchedErrors[ex.name] = true;
          if (['SecurityError', 'NS_ERROR_NOT_AVAILABLE', 'NS_ERROR_OUT_OF_MEMORY'].includes(ex.name)) {
            console.warn('Failed to display the ambient light');
            console.error(ex);
            return;
          }
          throw ex;
        }
      };
      this.setDrawWarning = ex => {
        const message = ex.name === 'SecurityError' ? 'A refresh could help, but it is most likely that your browser does not allow the ambient light to read the video pixels of this specific YouTube video. You can probably watch other YouTube videos without this problem.' : `A refresh of the page might help. If not, there could be a specific problem with this YouTube video. Or searching the error message below might help.\n\nError: ${ex.name}\nReason: ${ex.message}`;
        this.settings.setWarning(`Failed to display the ambient light\n\n${message}`);
      };
      this.afterNextFrame = async function afterNextFrame() {
        try {
          this.afterNextFrameIdleCallback = undefined;
          if (this.settings.videoOverlayEnabled) {
            this.detectFrameRates();
            this.checkIfNeedToHideVideoOverlay();
          }
          if (this.delayedUpdateSizesChanged && performance.now() - this.lastUpdateSizesChanged > 2000) {
            this.updateSizesChanged(true);
            if (this.sizesChanged) {
              await this.optionalFrame();
            }
          }
          if (performance.now() - this.lastUpdateStatsTime > this.updateStatsInterval) {
            this.lastUpdateStatsTime = performance.now();
            requestIdleCallback(function afterNextFrameUpdateStats() {
              if (!this.settings.videoOverlayEnabled) {
                this.detectFrameRates();
              }
              this.stats.update();
            }.bind(this), {
              timeout: 100
            });
          }
        } catch (ex) {
          if (this.scheduledNextFrame) {
            cancelAnimationFrame(this.scheduledNextFrame);
            this.scheduledNextFrame = undefined;
          }
          throw ex;
        }
      }.bind(this);
      this.videoFrameCounts = [];
      this.displayFrameCounts = [];
      this.displayFrameCount = 0;
      this.detectDisplayFrameRate = update => {
        this.displayFrameRate = this.detectFrameRate(this.displayFrameCounts, this.displayFrameCount, this.displayFrameRate, this.displayFrameTime, update);
        this.displayFrameTime = undefined;
      };
      this.ambientlightFrameCounts = [];
      this.shouldShow = () => this.settings.enabled && this.isOnVideoPage && !(this.isVrVideo && !this.settings.enableInVRVideos) && this.isInEnabledView();
      this.scheduleBarSizeDetection = async () => {
        try {
          if (!this.barDetection || this.barDetection.running || document.hidden) return;
          const docEl = document.documentElement;
          if (docEl && (docEl.getAttribute('data-ylg-scrubbing') === '1' || docEl.getAttribute('data-ylg-player-transition') === '1')) return;
          if (document.querySelector('.ytp-progress-bar-container:hover, .ytp-volume-area:hover, [data-ylg-dragging="1"]')) return;
          this.checkGetImageDataAllowed();
          if (!this.getImageDataAllowed) return;
          await this.barDetection.detect(this.shouldDrawDirectlyFromVideoElem() || (this.projectorBuffer.elem.height < 128 || this.projectorBuffer.elem.width < 128) && this.projectorBuffer.elem.height < this.videoElem.videoHeight ? this.videoElem : this.projectorBuffer.elem, this.settings.detectColoredHorizontalBarSizeEnabled, this.settings.detectHorizontalBarSizeOffsetPercentage, this.settings.detectHorizontalBarSizeEnabled, this.settings.horizontalBarsClipPercentage, this.settings.detectVerticalBarSizeEnabled, this.settings.verticalBarsClipPercentage, this.p ? this.p.h / this.p.w : 1, !this.settings.frameBlending, this.settings.barSizeDetectionAverageHistorySize || 1, this.settings.barSizeDetectionAllowedElementsPercentage || 20, this.settings.barSizeDetectionAllowedUnevenBarsPercentage || 20, wrapErrorHandler(this.scheduleBarSizeDetectionCallback));
        } catch (ex) {
          if (!this.showedDetectBarSizeWarning) {
            this.showedDetectBarSizeWarning = true;
            throw ex;
          }
        }
      };
      this.scheduleBarSizeDetectionCallback = async (horizontalPercentage, verticalPercentage, barSides) => {
        const sides = barSides || {};
        const horizontalBarChanged = this.settings.detectHorizontalBarSizeEnabled && horizontalPercentage !== undefined && this.setHorizontalBars(horizontalPercentage, sides.top, sides.bottom);
        const verticalBarChanged = this.settings.detectVerticalBarSizeEnabled && verticalPercentage !== undefined && this.setVerticalBars(verticalPercentage, sides.left, sides.right);
        if (!horizontalBarChanged && !verticalBarChanged) return;
        this.sizesChanged = true;
        await this.optionalFrame();
      };
      this.start = async (initial = false) => {
        if (!this.isOnVideoPage || !this.settings.enabled || this.pendingStart) return;
        if (this.handlePageVisibilityTimeout) {
          clearTimeout(this.handlePageVisibilityTimeout);
          this.handlePageVisibilityTimeout = undefined;
        }
        this.isPageHidden = document.visibilityState === 'hidden';
        if (!this.isPageHidden) {
          this.isAmbientlightHiddenOnWatchPage = false;
        }
        await this.updateHdr();
        this.showedCompareWarning = false;
        this.showedDetectBarSizeWarning = false;
        this.nextFrameTime = undefined;
        this.ambientlightVideoDroppedFrameCount = 0;
        this.buffersCleared = true;
        this.barDetection.reset();
        this.checkGetImageDataAllowed();
        await this.resetSettingsIfNeeded();
        this.updateKeywordsToPreventTheaterScaling();
        await this.updateView(true);
        this.pendingStart = true;
        if (initial) {
          if (document.visibilityState === 'hidden') {
            await new Promise(resolve => raf(resolve));
          }
        }
        this.pendingStart = undefined;
        this.isPageHidden = document.visibilityState === 'hidden';
        if (!this.isPageHidden) {
          this.isAmbientlightHiddenOnWatchPage = false;
        }
        if (this.shouldShow()) await this.show();
        if (!this.settings.enabled || !this.isOnVideoPage) return;
        this.calculateAverageVideoFramesDifference();
        this.lastUpdateStatsTime = performance.now() + this.updateStatsInterval;
        await this.nextFrame();
      };
      this.updateHdr = wrapErrorHandler(async function updateHdr() {
        var _this$videoElem2;
        if (!this.settings.webGL || !(((_this$videoElem2 = this.videoElem) === null || _this$videoElem2 === void 0 ? void 0 : _this$videoElem2.readyState) > 1)) return;
        try {
          let isHdr;
          if (typeof VideoFrame !== 'undefined') {
            var _videoFrame$colorSpac;
            const videoFrame = new VideoFrame(this.videoElem, {
              timestamp: 0
            });
            isHdr = (videoFrame === null || videoFrame === void 0 ? void 0 : (_videoFrame$colorSpac = videoFrame.colorSpace) === null || _videoFrame$colorSpac === void 0 ? void 0 : _videoFrame$colorSpac.primaries) === 'bt2020';
            videoFrame.close();
          } else {
            isHdr = await injectedScript.postAndReceiveMessage('is-hdr-video');
          }
          if (this.isHdr === isHdr) return;
          this.isHdr = isHdr;
          if (isHdr) {
            this.initWebGLHdrProjectorBuffer();
            this.projectorBuffer = this.hdrProjectorBuffer;
          } else if (this.hdrProjectorBuffer) {
            this.projectorBuffer = this.nonHdrProjectorBuffer;
          }
          this.sizesChanged = true;
        } catch (ex) {
          var _this$videoElem3;
          if ((ex === null || ex === void 0 ? void 0 : ex.name) === 'InvalidStateError') return;
          console.warn(`Failed to detect video color space:\n${ex.message}\n${''}(ReadyState: ${readyStateToString((_this$videoElem3 = this.videoElem) === null || _this$videoElem3 === void 0 ? void 0 : _this$videoElem3.readyState)})`);
        }
      }.bind(this), true);
      this.cancelScheduledRequestVideoFrame = () => {
        var _this$videoElem4;
        if (!this.requestVideoFrameCallbackId) return;
        if ((_this$videoElem4 = this.videoElem) !== null && _this$videoElem4 !== void 0 && _this$videoElem4.cancelVideoFrameCallback) {
          try {
            this.videoElem.cancelVideoFrameCallback(this.requestVideoFrameCallbackId);
          } catch {
            console.warn(`Failed to cancel current requested videoFrameCallback: ${this.requestVideoFrameCallbackId}`);
          }
        }
        this.requestVideoFrameCallbackId = undefined;
      };
      this.scheduleRequestVideoFrame = () => {
        if (this.requestVideoFrameCallbackId || this.settings.frameSync != FRAMESYNC_VIDEOFRAMES || this.videoIsHidden || !this.canScheduleNextFrame()) return;
        this.requestVideoFrameCallbackId = this.videoElem.requestVideoFrameCallback(this.onVideoFrame);
      };
      this.onVideoFrame = wrapErrorHandler(async function onVideoFrame(compose, info) {
        if (!this.requestVideoFrameCallbackId) {
          console.warn(`Old rvfc fired. Ignoring a possible duplicate. ${this.requestVideoFrameCallbackId} | ${compose} | ${info}`);
          return;
        }
        this.videoElem.requestVideoFrameCallback(function prescheduledVFC() {});
        this.stats.receiveVideoFrametimes(compose, info);
        this.requestVideoFrameCallbackId = undefined;
        this.videoFrameCallbackReceived = true;
        this.videoPresentedFrames = (info === null || info === void 0 ? void 0 : info.presentedFrames) || 0;
        this.videoFrameTime = compose;
        if (this.scheduledNextFrame) return;
        this.scheduledNextFrame = true;
        await this.onNextFrame();
      }.bind(this), true);
      this.updateLayoutPerformanceImprovements = wrapErrorHandler(() => {
        var _this$theming$liveCha, _this$theming$liveCha2;
        const html = document.documentElement;
        const liveChatHtml = (_this$theming$liveCha = this.theming.liveChatIframe) === null || _this$theming$liveCha === void 0 ? void 0 : (_this$theming$liveCha2 = _this$theming$liveCha.contentDocument) === null || _this$theming$liveCha2 === void 0 ? void 0 : _this$theming$liveCha2.documentElement;
        const enabled = this.settings.enabled && !this.isHidden && this.settings.layoutPerformanceImprovements;
        if (enabled) {
          html.setAttribute('data-ambientlight-layout-performance-improvements', true);
          if (liveChatHtml) liveChatHtml.setAttribute('data-ambientlight-layout-performance-improvements', true);
        } else {
          html.removeAttribute('data-ambientlight-layout-performance-improvements');
          if (liveChatHtml) liveChatHtml.removeAttribute('data-ambientlight-layout-performance-improvements');
        }
      }, true);
      this.updateAtTop = async () => {
        if (this.mastheadElem) this.mastheadElem.classList.toggle('at-top', this.atTop);
        if (this.settings.webGL) await this.projector.handleAtTopChange(this.atTop);
      };
      this.shouldEnableImmersiveMode = () => this.settings.immersiveTheaterView && this.view === VIEW_THEATER;
      return async function AmbientlightConstructor() {
        if (ytdAppElem) ytdAppElem.dataset.ytalElem = 'ytd-app';
        this.ytdAppElem = ytdAppElem;
        if (ytdWatchElem) ytdWatchElem.dataset.ytalElem = 'ytd-watch';
        this.ytdWatchElem = ytdWatchElem;
        if (mastheadElem) mastheadElem.dataset.ytalElem = 'masthead';
        this.mastheadElem = mastheadElem;
        this.detectChromiumBug1142112Workaround();
        this.detectChromiumBugDirectVideoOverlayWorkaround();
        this.detectMozillaBug1606251Workaround();
        this.detectMozillaBugSlowCanvas2DReadPixelsWorkaround();
        this.detectChromiumBug1092080Workaround();
        this.initElems(videoElem);
        await this.initSettings();
        this.applyChromiumBugDirectVideoOverlayWorkaround();
        await this.waitForPageload();
        this.theming = new Theming(this);
        this.stats = new Stats(this);
        this.barDetection = new BarDetection(this);
        this.detectChromiumBug1123708Workaround();
        this.detectChromiumBugVideoJitterWorkaround();
        if (document.visibilityState === 'hidden') {
          await new Promise(resolve => raf(resolve));
        }
        await this.initAmbientlightElems();
        this.initBuffersWrapper();
        await this.initProjectorBuffers();
        this.recreateProjectors();
        this.stats.initElems();
        this.initStyles();
        this.updateStyles();
        this.checkGetImageDataAllowed();
        await this.initListeners();
        new Promise(resolve => wrapErrorHandler(() => {
          this.initializedTime = performance.now();
          this.settings.onLoaded();
          resolve();
        })());
        if (this.settings.enabled) {
          await wrapErrorHandler(async () => {
            await this.enable(true);
          })();
        }
        return this;
      }.bind(this)();
    }
    get playerSmallContainerElem() {
      return document.querySelector(watchSelectors.map(selector => `${selector} #player-container-inner`).join(', '));
    }
    get playerTheaterContainerElem() {
      return document.querySelector(watchSelectors.map(selector => `${selector} #full-bleed-container`).join(', '));
    }
    get playerTheaterContainerElemFromVideo() {
      var _this$videoElem5;
      return (_this$videoElem5 = this.videoElem) === null || _this$videoElem5 === void 0 ? void 0 : _this$videoElem5.closest('#full-bleed-container');
    }
    get ytdWatchElemFromVideo() {
      var _this$videoElem6;
      return (_this$videoElem6 = this.videoElem) === null || _this$videoElem6 === void 0 ? void 0 : _this$videoElem6.closest(watchSelectors.join(', '));
    }
    get thumbnailOverlayElem() {
      if (!this._thumbnailOverlayElem) this._thumbnailOverlayElem = document.querySelector(watchSelectors.map(selector => `${selector} .ytp-cued-thumbnail-overlay`).join(', '));
      return this._thumbnailOverlayElem;
    }
    initElems(videoElem) {
      this.videoPlayerElem = videoElem.closest('.html5-video-player');
      if (!this.videoPlayerElem) {
        const error = new Error('Cannot find videoPlayerElem: .html5-video-player');
        error.details = getPageElems();
        error.details.videoIsInDocument = document.contains(videoElem);
        error.details.videoIsInBody = document.body.contains(videoElem);
        error.details.videoTree = getNodeTreeString(videoElem);
        setWarning(`Failed to load.\n${error.message}`);
        throw error;
      }
      this.videoPlayerElem.dataset.ytalElem = 'video-player';
      this.ytdPlayerElem = videoElem.closest('ytd-player');
      this.videoContainerElem = videoElem.closest('.html5-video-container');
      this.settingsMenuBtnParent = null;
      this.initVideoElem(videoElem, false);
    }
    initVideoElem(videoElem, initListeners = true) {
      this.cancelScheduledRequestVideoFrame();
      videoElem.dataset.ytalElem = 'video';
      this.videoElem = videoElem;
      this.applyChromiumBugDirectVideoOverlayWorkaround();
      if (initListeners) this.initVideoListeners();
    }
    detectMozillaBugSlowCanvas2DReadPixelsWorkaround() {
      const match = navigator.userAgent.match(/Firefox\/((?:\.|[0-9])+)/);
      const version = (match === null || match === void 0 ? void 0 : match.length) > 1 ? parseFloat(match[1]) : null;
      if (version && (version < 123 || version > 124)) {
        this.enableMozillaBugReadPixelsWorkaround = true;
      }
    }
    detectMozillaBug1606251Workaround() {
      const match = navigator.userAgent.match(/Firefox\/((?:\.|[0-9])+)/);
      const version = (match === null || match === void 0 ? void 0 : match.length) > 1 ? parseFloat(match[1]) : null;
      if (version && version < 74) {
        this.enableMozillaBug1606251Workaround = true;
      }
    }
    detectChromiumBug1142112Workaround() {
      const match = navigator.userAgent.match(/Chrome\/((?:\.|[0-9])+)/);
      const version = (match === null || match === void 0 ? void 0 : match.length) > 1 ? parseFloat(match[1]) : null;
      if (version && HTMLVideoElement.prototype.requestVideoFrameCallback) {
        this.enableChromiumBug1142112Workaround = true;
      }
    }
    applyChromiumBug1142112Workaround() {
      if (!this.enableChromiumBug1142112Workaround) return;
      injectedScript.postMessage('apply-chromium-bug-1142112-workaround');
    }
    detectChromiumBug1123708Workaround() {
      if (this.settings.webGL) return;
      const match = navigator.userAgent.match(/Chrome\/((?:\.|[0-9])+)/);
      const version = (match === null || match === void 0 ? void 0 : match.length) > 1 ? parseFloat(match[1]) : null;
      if (version && version >= 85) {
        this.enableChromiumBug1123708Workaround = true;
      }
    }
    detectChromiumBug1092080Workaround() {
      const match = navigator.userAgent.match(/Chrome\/((?:\.|[0-9])+)/);
      const version = (match === null || match === void 0 ? void 0 : match.length) > 1 ? parseFloat(match[1]) : null;
      if (version && version >= 82 && version < 88) {
        this.enableChromiumBug1092080Workaround = true;
      }
    }
    detectChromiumBugVideoJitterWorkaround() {
      if (!this.settings.webGL) return;
      const match = navigator.userAgent.match(/Chrome\/((?:\.|[0-9])+)/);
      const version = (match === null || match === void 0 ? void 0 : match.length) > 1 ? parseFloat(match[1]) : null;
      if (version) {
        this.enableChromiumBugVideoJitterWorkaround = true;
        this.settings.updateVisibility();
      }
    }
    detectChromiumBugDirectVideoOverlayWorkaround() {
      const match = navigator.userAgent.match(/Windows/);
      if ((match === null || match === void 0 ? void 0 : match.length) > 0) {
        this.enableChromiumBugDirectVideoOverlayWorkaround = true;
      }
    }
    applyChromiumBugDirectVideoOverlayWorkaround() {
      if (!this.videoElem || !this.settings) return;
      this.videoElem.classList.toggle('ambientlight__chromium-bug-direct-video-overlay-workaround', this.enableChromiumBugDirectVideoOverlayWorkaround && this.settings.chromiumDirectVideoOverlayWorkaround);
    }
    applyChromiumBugVideoJitterWorkaround() {
      try {
        if (!this.enableChromiumBugVideoJitterWorkaround) return;
        if (!this.settings.chromiumBugVideoJitterWorkaround) {
          if (this.chromiumBugVideoJitterWorkaround) {
            const {
              elem,
              observer
            } = this.chromiumBugVideoJitterWorkaround;
            observer.disconnect();
            if (elem.parentElement) elem.parentElement.removeChild(elem);
            this.chromiumBugVideoJitterWorkaround = undefined;
          }
          return;
        }
        if (this.chromiumBugVideoJitterWorkaround) return;
        const elem = document.createElement('div');
        elem.classList.add('ambientlight__chromium-bug-video-jitter-workaround');
        const update = wrapErrorHandler(function chromiumBugVideoJitterWorkaroundUpdate(isPlaying) {
          if (isPlaying === undefined) {
            isPlaying = this.videoPlayerElem.classList.contains('playing-mode');
          }
          const enable = this.averageVideoFramesDifference >= this.averageVideoFramesDifference1SecondThreshold && isPlaying && !this.isHidden && !this.videoIsHidden && !(this.settings.spread === 0 && this.settings.blur2 === 0);
          if (enable && elem.parentElement !== this.containerElem) {
            this.containerElem.appendChild(elem);
          } else if (!enable && elem.parentElement) {
            elem.parentElement.removeChild(elem);
          }
        }.bind(this), true);
        const observer = new MutationObserver(wrapErrorHandler(function chromiumBugVideoJitterWorkaroundMutation(mutations) {
          if (!this.chromiumBugVideoJitterWorkaround) return;
          for (const mutation of mutations) {
            const wasPlaying = mutation.oldValue.split(' ').includes('playing-mode');
            const isPlaying = mutation.target.classList.contains('playing-mode');
            if (wasPlaying === isPlaying) continue;
            update(isPlaying);
          }
        }.bind(this), true));
        observer.observe(this.videoPlayerElem, {
          attributes: true,
          attributeFilter: ['class'],
          attributeOldValue: true
        });
        this.chromiumBugVideoJitterWorkaround = {
          elem,
          observer,
          update
        };
        update(this.videoPlayerElem.classList.contains('playing-mode'));
      } catch (ex) {
        console.warn('applyChromiumBugVideoJitterWorkaround error. Continuing ambientlight initialization...');
        SentryReporter.captureException(ex);
        this.enableChromiumBugVideoJitterWorkaround = false;
      }
    }
    initStyles() {
      this.styleElem = document.createElement('style');
      this.styleElem.appendChild(document.createTextNode(''));
      document.head.appendChild(this.styleElem);
    }
    initAverageVideoFramesDifferenceListeners() {
      if (!this.ytdWatchElem) return;
      try {
        on(this.ytdWatchElem, 'yt-page-data-will-update', () => {
          if (this.averageVideoFramesDifference === 1) return;
          this.resetAverageVideoFramesDifference();
        }, undefined, true);
        on(document, 'yt-page-data-updated', () => {
          if (!this.settings.enabled || !this.isOnVideoPage) return;
          this.calculateAverageVideoFramesDifference();
        }, undefined, true);
      } catch (ex) {
        SentryReporter.captureException(ex);
      }
    }
    initVideoListeners() {
      this.videoListeners = this.videoListeners || {
        seeked: async () => {
          var _this$projectorBuffer, _this$projectorBuffer2;
          if (!this.settings.enabled || !this.isOnVideoPage) return;
          if ((_this$projectorBuffer = this.projectorBuffer) !== null && _this$projectorBuffer !== void 0 && (_this$projectorBuffer2 = _this$projectorBuffer.ctx) !== null && _this$projectorBuffer2 !== void 0 && _this$projectorBuffer2.clearPreviousRect) {
            this.projectorBuffer.ctx.clearPreviousRect();
          }
          if (await this.initVideoIfSrcChanged()) return;
          this.previousPresentedFrames = 0;
          this.videoFrameCounts = [];
          this.videoPresentedFrames = 0;
          this.displayFrameCounts = [];
          this.ambientlightFrameCounts = [];
          this.lastUpdateStatsTime = performance.now();
          this.barDetection.cancel();
          this.buffersCleared = true;
          if (this.settings.webGL && (this.settings.frameFading || this.settings.frameBlending)) {
            this.projector.drawTextureSize = {
              width: 0,
              height: 0
            };
          }
          await this.optionalFrame();
        },
        loadstart: () => {
          this.settings.setWarning(undefined, undefined, undefined, 'encrypted');
        },
        encrypted: () => {
          this.settings.setWarning('Unable to display an ambient light because YouTube has applied DRM protection to this video', true, true, 'encrypted');
        },
        loadeddata: async () => {
          var _this$projectorBuffer3, _this$projectorBuffer4;
          if (!this.settings.enabled || !this.isOnVideoPage) return;
          this.sizesChanged = true;
          this.buffersCleared = true;
          if ((_this$projectorBuffer3 = this.projectorBuffer) !== null && _this$projectorBuffer3 !== void 0 && (_this$projectorBuffer4 = _this$projectorBuffer3.ctx) !== null && _this$projectorBuffer4 !== void 0 && _this$projectorBuffer4.clearPreviousRect) {
            this.projectorBuffer.ctx.clearPreviousRect();
          }
          this.checkGetImageDataAllowed();
          await this.updateHdr();
          await this.initVideoIfSrcChanged();
        },
        playing: async () => {
          if (!this.settings.enabled || !this.isOnVideoPage) return;
          if (this.videoElem.paused) return;
          await this.optionalFrame();
        },
        ended: () => {
          if (!this.settings.enabled || !this.isOnVideoPage) return;
          if (this.clearTime < performance.now() - 500) this.clear();
          this.stats.hide();
          this.scheduledNextFrame = false;
          this.resetVideoParentElemStyle();
        },
        emptied: () => {
          if (!this.settings.enabled || !this.isOnVideoPage) return;
          if (this.clearTime < performance.now() - 500) this.clear();
          this.scheduledNextFrame = false;
        },
        error: ex => {
          const videoElem = ex === null || ex === void 0 ? void 0 : ex.target;
          const error = videoElem === null || videoElem === void 0 ? void 0 : videoElem.error;
          console.log(`Restoring the ambient light after a video error...
Video error: ${mediaErrorToString(error === null || error === void 0 ? void 0 : error.code)} ${error !== null && error !== void 0 && error.message ? `(${error === null || error === void 0 ? void 0 : error.message})` : ''}
Video network state: ${networkStateToString(videoElem === null || videoElem === void 0 ? void 0 : videoElem.networkState)}
Video ready state: ${readyStateToString(videoElem === null || videoElem === void 0 ? void 0 : videoElem.readyState)}`);
          if (this.clearTime < performance.now() - 500) this.clear();
          this.cancelScheduledRequestVideoFrame();
          if (this.handleVideoErrorTimeout) return;
          this.handleVideoErrorTimeout = setTimeout$1(this.handleVideoError, 1000);
        },
        click: this.settings.onCloseMenu,
        enterpictureinpicture: async () => {
          this.videoIsPictureInPicture = true;
          await this.optionalFrame();
        },
        leavepictureinpicture: async () => {
          this.videoIsPictureInPicture = false;
          await this.optionalFrame();
        }
      };
      for (const name in this.videoListeners) {
        off(this.videoElem, name, this.videoListeners[name]);
        on(this.videoElem, name, this.videoListeners[name]);
      }
      if (this.ytdWatchElem) {
        this.playerListeners = this.playerListeners || {
          'yt-autonav-pause-player-ended': this.videoListeners.ended
        };
        for (const name in this.playerListeners) {
          off(this.ytdWatchElem, name, this.playerListeners[name]);
          on(this.ytdWatchElem, name, this.playerListeners[name]);
        }
      }
      if (this.videoObserver) {
        this.videoObserver.disconnect();
      }
      this.videoIsHidden = false;
      if (!this.videoObserver) {
        this.videoObserver = new IntersectionObserver(wrapErrorHandler((entries, observer) => {
          var _this$chromiumBugVide3;
          if (!window.ambientlight) return;
          if (window.ambientlight !== this) {
            observer.disconnect();
            return;
          }
          for (const entry of entries) {
            if (this.videoElem !== entry.target) {
              this.videoObserver.unobserve(entry.target);
              continue;
            }
            this.videoIsHidden = entry.intersectionRatio === 0;
            this.videoVisibilityChangeTime = performance.now();
          }
          if ((_this$chromiumBugVide3 = this.chromiumBugVideoJitterWorkaround) !== null && _this$chromiumBugVide3 !== void 0 && _this$chromiumBugVide3.update) this.chromiumBugVideoJitterWorkaround.update();
        }, true), {
          rootMargin: '-70px 0px 0px 0px',
          threshold: 0.0001
        });
      }
      this.videoObserver.observe(this.videoElem);
      this.applyChromiumBug1142112Workaround();
      this.applyChromiumBugVideoJitterWorkaround();
    }
    async initListeners() {
      this.initVideoListeners();
      if (this.settings.webGL) {
        this.projector.handleRestored = async () => {
          this.buffersCleared = true;
          this.sizesChanged = true;
          this.cancelScheduledRequestVideoFrame();
          this.videoElem.currentTime = this.videoElem.currentTime;
          await this.optionalFrame();
        };
      }
      on(document, 'visibilitychange', this.handleDocumentVisibilityChange, false);
      on(document, 'fullscreenchange', async function fullscreenchange() {
        await this.updateSizes();
      }.bind(this), false);
      if (this.topElem) {
        this.topElemObserver = new IntersectionObserver(wrapErrorHandler(async entries => {
          let atTop = true;
          for (const entry of entries) {
            atTop = entry.intersectionRatio !== 0;
          }
          if (this.atTop === atTop) return;
          this.atTop = atTop;
          await this.updateAtTop();
          if (this.isFillingFullscreen && !this.atTop) {
            this.buffersCleared = true;
            await this.optionalFrame();
          }
        }, true), {
          threshold: 0.0001
        });
        this.topElemObserver.observe(this.topElem);
        this.atTop = window.scrollY === 0;
        await this.updateAtTop();
      }
      if (this.settings.webGL) on(window, 'resize', this.projector.handleWindowResize, false);
      const resizeTooSmall = (pRect, rect) => Math.abs(rect.x - ((pRect === null || pRect === void 0 ? void 0 : pRect.x) || 0)) <= 2 && Math.abs(rect.y - ((pRect === null || pRect === void 0 ? void 0 : pRect.y) || 0)) <= 2 && Math.abs(rect.width - ((pRect === null || pRect === void 0 ? void 0 : pRect.width) || 0)) <= 2 && Math.abs(rect.height - ((pRect === null || pRect === void 0 ? void 0 : pRect.height) || 0)) <= 2;
      let previousHtmlRect;
      this.htmlResizeObserver = new ResizeObserver(wrapErrorHandler(function htmlResize(e) {
        if (!this.settings.enabled || !this.isOnVideoPage) return;
        const rect = e[0].contentRect;
        if (resizeTooSmall(previousHtmlRect, rect)) return;
        previousHtmlRect = rect;
        this.resize();
      }.bind(this), true));
      this.htmlResizeObserver.observe(document.documentElement);
      let previousVideoPlayerRect;
      this.videoPlayerResizeObserver = new ResizeObserver(wrapErrorHandler(function videoPlayerResize(e) {
        if (!this.settings.enabled || !this.isOnVideoPage) {
          previousVideoPlayerRect = undefined;
          return;
        }
        const rect = e[0].contentRect;
        if (resizeTooSmall(previousVideoPlayerRect, rect)) return;
        if (!this.settings.enabled) return;
        previousVideoPlayerRect = rect;
        this.resize(this.videoPlayerResizeToFullscreen ? 0 : this.videoPlayerResizeFromFullscreen ? 0 : 0);
        this.videoPlayerResizeFromFullscreen = false;
        this.videoPlayerResizeToFullscreen = false;
      }.bind(this), true));
      this.videoPlayerResizeObserver.observe(this.videoPlayerElem);
      let previousVideoRect;
      this.videoResizeObserver = new ResizeObserver(wrapErrorHandler(function videoResize(e) {
        if (!this.settings.enabled || !this.isOnVideoPage) {
          previousVideoRect = undefined;
          return;
        }
        const rect = e[0].contentRect;
        if (resizeTooSmall(previousVideoRect, rect)) {
          return;
        }
        previousVideoRect = rect;
        this.resize();
      }.bind(this), true));
      this.videoResizeObserver.observe(this.videoElem);
      injectedScript.addMessageListener('sizes-changed', () => {
        this.sizesChanged = true;
      });
      on(this.videoElem, 'focus', this.handleVideoFocus, true);
      this.theming.initListeners();
      this.initAverageVideoFramesDifferenceListeners();
      const videoPlayerObserver = new MutationObserver(wrapErrorHandler(async function videoPlayerMutation() {
        const viewChanged = await this.updateView();
        const videoHiddenChanged = this.updateIsVideoHiddenOnWatchPage();
        if (!viewChanged && !videoHiddenChanged) return;
        if (videoHiddenChanged && this.isVideoHiddenOnWatchPage) {
          if (this.clearTime < performance.now() - 500) this.clear();
          this.resetVideoParentElemStyle();
          return;
        }
        if (viewChanged || videoHiddenChanged && !this.isVideoHiddenOnWatchPage) {
          await this.optionalFrame();
        }
      }.bind(this), true));
      this.updateIsVideoHiddenOnWatchPage();
      videoPlayerObserver.observe(this.videoPlayerElem, {
        attributes: true,
        attributeFilter: ['class']
      });
      if (this.thumbnailOverlayElem) {
        videoPlayerObserver.observe(this.thumbnailOverlayElem, {
          attributes: true,
          attributeFilter: ['style']
        });
      }
      const playerContainersObserver = new MutationObserver(wrapErrorHandler(async function playerContainerMutation() {
        await this.updateView();
        this.sizesChanged = true;
        if (typeof this.syncDetachedVideo === 'function') this.syncDetachedVideo();
        await this.updateSizes();
        await this.optionalFrame();
      }.bind(this), true));
      const playerContainersObserverOptions = {
        childList: true
      };
      const playerTheaterContainerElem = this.playerTheaterContainerElem;
      if (playerTheaterContainerElem) {
        playerContainersObserver.observe(playerTheaterContainerElem, playerContainersObserverOptions);
      }
      const playerSmallContainerElem = this.playerSmallContainerElem;
      if (playerSmallContainerElem) {
        playerContainersObserver.observe(playerSmallContainerElem, playerContainersObserverOptions);
      }
      await this.updateView();
    }
    async toggleEnabled(enabled) {
      if (this.pendingStart) return;
      enabled = enabled !== undefined ? enabled : !this.settings.enabled;
      if (enabled) {
        await this.enable();
      } else {
        await this.disable();
      }
      this.settings.displayBezelForSetting('enabled');
    }
    async checkGetImageDataAllowed() {
      const isSameOriginVideo = (!!this.videoElem.src && this.videoElem.src.indexOf(location.origin) !== -1) || (!this.videoElem.src && !!this.videoElem.srcObject);
      const getImageDataAllowed = !window.chrome || isSameOriginVideo || !isSameOriginVideo && this.videoElem.crossOrigin;
      if (this.videoElem.src && !getImageDataAllowed && !this.crossOriginApplied) {
        console.warn(`Detected cross origin video. Applying workaround... ${this.videoElem.src}, ${this.videoElem.crossOrigin}`);
        this.crossOriginApplied = true;
        try {
          const currentTime = this.videoElem.currentTime;
          this.videoElem.crossOrigin = 'use-credentials';
          await injectedScript.postAndReceiveMessage('video-player-reload-video-by-id');
          this.videoElem.currentTime = currentTime;
        } catch {
          console.warn(`Detected cross origin video. Failed to apply workaround...  ${this.videoElem.src}, ${this.videoElem.crossOrigin}`);
        }
      }
      if (this.getImageDataAllowed === getImageDataAllowed) return;
      this.getImageDataAllowed = getImageDataAllowed;
      this.settings.updateVisibility();
    }
    async initAmbientlightElems() {
      this.elem = document.createElement('div');
      this.elem.classList.add('ambientlight');
      this.containerElem = document.createElement('div');
      this.containerElem.classList.add('ambientlight__container');
      this.containerElem.style.position = 'absolute';
      this.elem.prepend(this.containerElem);
      if (this.mastheadElem) {
        this.topElem = document.createElement('div');
        this.topElem.classList.add('ambientlight__top');
        this.elem.prepend(this.topElem);
      }
      this.clearfixElem = document.createElement('div');
      this.clearfixElem.classList.add('ambientlight__clearfix');
      this.elem.prepend(this.clearfixElem);
      this.videoShadowElem = document.createElement('div');
      this.videoShadowElem.classList.add('ambientlight__video-shadow');
      this.containerElem.prepend(this.videoShadowElem);
      this.filterElem = document.createElement('div');
      this.filterElem.classList.add('ambientlight__filter');
      this.containerElem.prepend(this.filterElem);
      if (this.enableChromiumBug1123708Workaround) {
        this.chromiumBug1123708WorkaroundElem = new Canvas(1, 1, true);
        this.chromiumBug1123708WorkaroundElem.classList.add('ambientlight__chromium-bug-1123708-workaround');
        this.filterElem.prepend(this.chromiumBug1123708WorkaroundElem);
      }
      this.clipElem = document.createElement('div');
      this.clipElem.classList.add('ambientlight__clip');
      this.filterElem.prepend(this.clipElem);
      this.projectorsElem = document.createElement('div');
      this.projectorsElem.classList.add('ambientlight__projectors');
      this.clipElem.prepend(this.projectorsElem);
      this.projectorListElem = document.createElement('div');
      this.projectorListElem.classList.add('ambientlight__projector-list');
      this.projectorsElem.prepend(this.projectorListElem);
      this.appendElemToContentElem();
      await this.initProjector();
    }
    getFullscreenContentElem() {
      let elem = this.getContentElem();
      if (document.fullscreenElement) {
        if (!document.fullscreenElement.contains(elem)) {
          elem = document.fullscreenElement;
        }
      }
      return elem;
    }
    appendElemToContentElem() {
      const contentElem = this.getContentElem();
      if (this.elem.parentElement === contentElem) return;
      contentElem.prepend(this.elem);
    }
    appendElemToFullscreenElem() {
      const fullscreenContentElem = this.getFullscreenContentElem();
      if (this.elem.parentElement === fullscreenContentElem) return;
      fullscreenContentElem.prepend(this.elem);
    }
    initBuffersWrapper() {
      this.buffersWrapperElem = document.createElement('div');
      this.buffersWrapperElem.classList.add('ambientlight__buffers-wrapper');
      this.containerElem.appendChild(this.buffersWrapperElem);
    }
    async initProjectorBuffers() {
      let projectorsBufferElem;
      let projectorsBufferCtx;
      if (this.settings.webGL) {
        try {
          projectorsBufferElem = new WebGLOffscreenCanvas(1, 1, this, this.settings);
          projectorsBufferCtx = await projectorsBufferElem.getContext('2d', ctxOptions);
          if (this.settings.webGLCrashDate) {
            this.settings.webGLCrashDate = undefined;
            this.settings.webGLCrashVersion = undefined;
            this.settings.saveStorageEntry('webGLCrash', undefined);
            this.settings.saveStorageEntry('webGLCrashVersion', undefined);
            this.settings.updateWebGLCrashDescription();
          }
        } catch (ex) {
          projectorsBufferCtx = undefined;
          if (!this.settings.webGLCrashDate) {
            SentryReporter.captureException(ex);
          } else {
            console.log(ex);
            if (ex !== null && ex !== void 0 && ex.details) console.log(ex.details);
          }
          this.settings.handleWebGLCrash();
        }
      }
      if (!projectorsBufferCtx) {
        projectorsBufferElem = new SafeOffscreenCanvas(1, 1, true);
        projectorsBufferCtx = projectorsBufferElem.getContext('2d', ctxOptions);
      }
      if (projectorsBufferElem.tagName === 'CANVAS') {
        this.buffersWrapperElem.appendChild(projectorsBufferElem);
      }
      this.nonHdrProjectorBuffer = {
        elem: projectorsBufferElem,
        ctx: projectorsBufferCtx
      };
      this.projectorBuffer = this.nonHdrProjectorBuffer;
    }
    initWebGLHdrProjectorBuffer() {
      if (this.hdrProjectorBuffer) return;
      const hdrProjectorsBufferElem = new SafeOffscreenCanvas(1, 1, true);
      const hdrProjectorsBufferCtx = hdrProjectorsBufferElem.getContext('2d', ctxOptions);
      if (hdrProjectorsBufferElem.tagName === 'CANVAS') {
        this.buffersWrapperElem.appendChild(hdrProjectorsBufferElem);
      }
      this.hdrProjectorBuffer = {
        elem: hdrProjectorsBufferElem,
        ctx: hdrProjectorsBufferCtx
      };
    }
    async initSettings() {
      this.settings = await new Settings(this, this.settingsMenuBtnParent, this.videoPlayerElem);
      parseSettingsToSentry(this.settings);
    }
    initVideoOverlay() {
      const videoOverlayElem = new Canvas(1, 1);
      videoOverlayElem.classList.add('ambientlight__video-overlay');
      this.videoOverlay = {
        elem: videoOverlayElem,
        ctx: videoOverlayElem.getContext('2d', {
          ...ctxOptions,
          alpha: true
        }),
        isHiddenChangeTimestamp: 0
      };
    }
    initFrameBlending() {
      const previousProjectorsBufferElem = new Canvas(this.projectorBuffer.elem.width, this.projectorBuffer.elem.height, true);
      if (previousProjectorsBufferElem.tagName === 'CANVAS') {
        this.buffersWrapperElem.appendChild(previousProjectorsBufferElem);
      }
      this.previousProjectorBuffer = {
        elem: previousProjectorsBufferElem,
        ctx: previousProjectorsBufferElem.getContext('2d', ctxOptions)
      };
      const blendedProjectorsBufferElem = new Canvas(this.projectorBuffer.elem.width, this.projectorBuffer.elem.height, true);
      if (blendedProjectorsBufferElem.tagName === 'CANVAS') {
        this.buffersWrapperElem.appendChild(blendedProjectorsBufferElem);
      }
      this.blendedProjectorBuffer = {
        elem: blendedProjectorsBufferElem,
        ctx: blendedProjectorsBufferElem.getContext('2d', ctxOptions)
      };
    }
    initVideoOverlayWithFrameBlending() {
      const videoOverlayBufferElem = new Canvas(this.srcVideoOffset.width, this.srcVideoOffset.height, true);
      if (videoOverlayBufferElem.tagName === 'CANVAS') {
        this.buffersWrapperElem.appendChild(videoOverlayBufferElem);
      }
      this.videoOverlayBuffer = {
        elem: videoOverlayBufferElem,
        ctx: videoOverlayBufferElem.getContext('2d', ctxOptions)
      };
      const previousVideoOverlayBufferElem = new Canvas(this.srcVideoOffset.width, this.srcVideoOffset.height, true);
      if (previousVideoOverlayBufferElem.tagName === 'CANVAS') {
        this.buffersWrapperElem.appendChild(previousVideoOverlayBufferElem);
      }
      this.previousVideoOverlayBuffer = {
        elem: previousVideoOverlayBufferElem,
        ctx: previousVideoOverlayBufferElem.getContext('2d', ctxOptions)
      };
    }
    async resetSettingsIfNeeded() {
      const videoPath = location.search;
      if (!this.prevVideoPath || videoPath !== this.prevVideoPath) {
        if (this.settings.horizontalBarsClipPercentageReset) {
          const horizontalBarChanged = this.setHorizontalBars(0);
          const verticalBarChanged = this.setVerticalBars(0);
          if (horizontalBarChanged || verticalBarChanged) {
            this.sizesChanged = true;
            await this.optionalFrame();
          }
        }
      }
      this.prevVideoPath = videoPath;
      await this.settings.updateHdr();
    }
    getBarClipSides() {
      const hSym = this.isVrVideo ? 0 : (Number(this.settings.horizontalBarsClipPercentage) || 0);
      const vSym = this.isVrVideo ? 0 : (Number(this.settings.verticalBarsClipPercentage) || 0);
      if (!this.barClipSides) {
        this.barClipSides = { top: hSym, bottom: hSym, left: vSym, right: vSym };
      }
      const hAvg = (this.barClipSides.top + this.barClipSides.bottom) / 2;
      const vAvg = (this.barClipSides.left + this.barClipSides.right) / 2;
      if (hSym === 0 || Math.abs(hAvg - hSym) > 0.05) {
        this.barClipSides.top = hSym;
        this.barClipSides.bottom = hSym;
      }
      if (vSym === 0 || Math.abs(vAvg - vSym) > 0.05) {
        this.barClipSides.left = vSym;
        this.barClipSides.right = vSym;
      }
      return this.barClipSides;
    }
    setHorizontalBars(percentage, topPct, bottomPct) {
      const sides = this.getBarClipSides();
      const nextTop = (typeof topPct === 'number' && isFinite(topPct)) ? topPct : percentage;
      const nextBottom = (typeof bottomPct === 'number' && isFinite(bottomPct)) ? bottomPct : percentage;
      const nextAvg = Math.round(((nextTop + nextBottom) / 2) * 100) / 100;
      const unchanged = this.settings.horizontalBarsClipPercentage === nextAvg &&
        sides.top === nextTop && sides.bottom === nextBottom;
      if (unchanged) return false;
      this.barClipSides.top = nextTop;
      this.barClipSides.bottom = nextBottom;
      this.settings.set('horizontalBarsClipPercentage', nextAvg, true);
      return true;
    }
    setVerticalBars(percentage, leftPct, rightPct) {
      const sides = this.getBarClipSides();
      const nextLeft = (typeof leftPct === 'number' && isFinite(leftPct)) ? leftPct : percentage;
      const nextRight = (typeof rightPct === 'number' && isFinite(rightPct)) ? rightPct : percentage;
      const nextAvg = Math.round(((nextLeft + nextRight) / 2) * 100) / 100;
      const unchanged = this.settings.verticalBarsClipPercentage === nextAvg &&
        sides.left === nextLeft && sides.right === nextRight;
      if (unchanged) return false;
      this.barClipSides.left = nextLeft;
      this.barClipSides.right = nextRight;
      this.settings.set('verticalBarsClipPercentage', nextAvg, true);
      return true;
    }
    recreateProjectors() {
      this.levels = Math.max(2, Math.round(this.settings.spread / this.settings.edge) + this.innerStrength + 1);
      if (this.projector.recreate) {
        this.projector.recreate(this.levels);
      }
    }
    clear() {
      this.clearTime = performance.now();
      this.barDetection.clear();
      const canvasses = [];
      if (this.projector) {
        canvasses.push({
          ctx: this.projector
        });
      }
      if (this.projectorBuffer) {
        canvasses.push(this.projectorBuffer);
      }
      if (this.previousProjectorBuffer) {
        canvasses.push(this.previousProjectorBuffer);
        canvasses.push(this.blendedProjectorBuffer);
      }
      if (this.videoOverlay) {
        canvasses.push(this.videoOverlay);
        if (this.videoOverlayBuffer) {
          canvasses.push(this.videoOverlayBuffer);
          canvasses.push(this.previousVideoOverlayBuffer);
        }
      }
      for (const canvas of canvasses) {
        var _canvas$ctx;
        if ((_canvas$ctx = canvas.ctx) !== null && _canvas$ctx !== void 0 && _canvas$ctx.clearRect) {
          if (!canvas.ctx.isContextLost || !canvas.ctx.isContextLost()) {
            if (canvas.elem) {
              canvas.ctx.clearRect(0, 0, canvas.elem.width, canvas.elem.height);
            } else {
              canvas.ctx.clearRect();
            }
          }
        } else if (canvas.elem) {
          canvas.elem.width = 1;
        }
      }
      this.buffersCleared = true;
      this.sizesChanged = true;
      this.checkIfNeedToHideVideoOverlay();
      this.scheduleNextFrame();
    }
    updateVideoScale() {
      var _this$videoElem7, _this$videoElem8, _this$videoPlayerElem3, _this$videoPlayerElem4;
      let videoScale = this.isVrVideo ? 100 : this.settings[`videoScale.${this.view}`] ?? 100;
      if (this.settings.detectVideoFillScaleEnabled && (_this$videoElem7 = this.videoElem) !== null && _this$videoElem7 !== void 0 && _this$videoElem7.offsetWidth && (_this$videoElem8 = this.videoElem) !== null && _this$videoElem8 !== void 0 && _this$videoElem8.offsetHeight && (_this$videoPlayerElem3 = this.videoPlayerElem) !== null && _this$videoPlayerElem3 !== void 0 && _this$videoPlayerElem3.offsetWidth && (_this$videoPlayerElem4 = this.videoPlayerElem) !== null && _this$videoPlayerElem4 !== void 0 && _this$videoPlayerElem4.offsetHeight) {
        const barScaleX = this.isVrVideo ? 1 : (100 - this.settings.verticalBarsClipPercentage * 2) / 100;
        const barScaleY = this.isVrVideo ? 1 : (100 - this.settings.horizontalBarsClipPercentage * 2) / 100;
        const barScaledVideoWidth = this.videoElem.offsetWidth * barScaleX;
        const barScaledVideoHeight = this.videoElem.offsetHeight * barScaleY;
        const containerWidth = this.videoPlayerElem.offsetWidth * (videoScale / 100);
        const containerHeight = this.videoPlayerElem.offsetHeight * (videoScale / 100);
        const filledVideoScaleX = containerWidth / barScaledVideoWidth;
        const filledVideoScaleY = containerHeight / barScaledVideoHeight;
        const filledVideoScale = Math.round(Math.min(filledVideoScaleX, filledVideoScaleY) * 10000) / 100;
        if (!isNaN(filledVideoScale) && !(filledVideoScale > 100 && filledVideoScale < 100.5)) {
          videoScale = filledVideoScale;
        }
      }
      this.videoScale = videoScale;
      setStyleProperty(document.body, '--ytal-html5-video-player-overflow', this.videoScale > 100 ? 'visible' : '');
    }
    async updateSizes() {
      var _this$ytdWatchElem, _this$vrVideoElem, _this$vrVideoElem2, _this$p, _this$p2;
      await this.updateView();
      this.updateVideoScale();
      const noClipOrScale = this.isVrVideo || this.settings.horizontalBarsClipPercentage == 0 && this.settings.verticalBarsClipPercentage == 0 && this.videoScale == 100;
      const videoParentElem = this.videoElem.parentElement;
      const notVisible = !this.settings.enabled || this.isVrVideo && !this.settings.enableInVRVideos || !videoParentElem || !this.videoPlayerElem || !this.isInEnabledView();
      if (notVisible || noClipOrScale) {
        this.resetVideoParentElemStyle();
      }
      this.lastUpdateSizesChanged = performance.now();
      if (notVisible) {
        await this.hide();
        return false;
      }
      const barSides = this.getBarClipSides();
      const leftClip = this.isVrVideo ? 0 : barSides.left / 100;
      const topClip = this.isVrVideo ? 0 : barSides.top / 100;
      const rightClip = this.isVrVideo ? 0 : barSides.right / 100;
      const bottomClip = this.isVrVideo ? 0 : barSides.bottom / 100;
      this.barsClip = [leftClip, topClip, rightClip, bottomClip];
      this.clippedVideoScale = [Math.max(0.1, 1 - leftClip - rightClip), Math.max(0.1, 1 - topClip - bottomClip)];
      const shiftFracX = (leftClip - rightClip) / 2;
      const shiftFracY = (topClip - bottomClip) / 2;
      this.shouldStyleVideoParentElem = this.isOnVideoPage && !this.isVideoHiddenOnWatchPage && !this.videoElem.ended && !noClipOrScale && !this.isControlledByAnotherExtension;
      if (this.shouldStyleVideoParentElem) {
        const top = Math.max(0, parseInt(this.videoElem.style.top) || 0);
        const left = Math.max(0, parseInt(this.videoElem.style.left) || 0);
        const width = Math.max(0, parseInt(this.videoElem.style.width) || this.videoElem.offsetWidth || 0);
        const heightPx = Math.max(0, parseInt(this.videoElem.style.height) || this.videoElem.offsetHeight || 0);
        const shiftX = Math.round(width * shiftFracX * 100) / 100;
        const shiftY = Math.round(heightPx * shiftFracY * 100) / 100;
        videoParentElem.style.width = `${width}px`;
        videoParentElem.style.height = this.videoElem.style.height || '100%';
        videoParentElem.style.marginBottom = `${-this.videoElem.offsetHeight}px`;
        videoParentElem.style.overflow = 'hidden';
        const parentShift = (shiftX || shiftY) ? `translate(${shiftX}px, ${shiftY}px) ` : '';
        videoParentElem.style.transform = `
        translate(${left}px, ${top}px)
        scale(${this.videoScale / 100})
        ${parentShift}scale(${this.clippedVideoScale[0]}, ${this.clippedVideoScale[1]})
      `;
        const videoClipScale = this.clippedVideoScale.map(scale => Math.round(1000 * (1 / scale)) / 1000);
        const videoShift = (shiftX || shiftY) ? ` translate(${-shiftX}px, ${-shiftY}px)` : '';
        setStyleProperty(videoParentElem, '--video-transform', `translate(${-left}px, ${-top}px) scale(${videoClipScale[0]}, ${videoClipScale[1]})${videoShift}`);
      } else {
        this.resetVideoParentElemStyle();
      }
      if (this.isVrVideo !== !!this.vrVideoElem) {
        if (this.isVrVideo) {
          this.initVR();
        } else {
          this.disposeVR();
        }
      }
      this.videoOffset = this.getElemRect(this.isVrVideo ? this.vrVideoElem : this.videoElem);
      this.isFillingFullscreen = this.isFullscreen && Math.abs(this.videoOffset.width - window.innerWidth) < 10 && Math.abs(this.videoOffset.height - window.innerHeight) < 10 && noClipOrScale;
      if (this.videoOffset.top === undefined || !this.videoOffset.width || !this.videoOffset.height || !this.videoElem.videoWidth || !this.videoElem.videoHeight) return false;
      const unscaledWidth = Math.round(this.videoOffset.width / (this.videoScale / 100));
      const unscaledHeight = Math.round(this.videoOffset.height / (this.videoScale / 100));
      const unscaledLeft = Math.round(this.videoOffset.left + window.scrollX - (unscaledWidth - this.videoOffset.width) / 2);
      const scrollYCorrection = ((_this$ytdWatchElem = this.ytdWatchElem) === null || _this$ytdWatchElem === void 0 ? void 0 : _this$ytdWatchElem.tagName) === 'YTD-WATCH-FIXIE' && this.view === VIEW_SMALL ? window.scrollY : 0;
      const unscaledTop = Math.round(this.videoOffset.top - scrollYCorrection - (unscaledHeight - this.videoOffset.height) / 2);
      const projShiftX = Math.round(unscaledWidth * shiftFracX * 100) / 100;
      const projShiftY = Math.round(unscaledHeight * shiftFracY * 100) / 100;
      const projShift = (projShiftX || projShiftY) ? `translate(${projShiftX}px, ${projShiftY}px) ` : '';
      this.projectorsElem.style.left = `${unscaledLeft}px`;
      this.projectorsElem.style.top = `${unscaledTop - 1}px`;
      this.projectorsElem.style.width = `${unscaledWidth}px`;
      this.projectorsElem.style.height = `${unscaledHeight}px`;
      this.projectorsElem.style.transform = `
      scale(${this.videoScale / 100})
      ${projShift}scale(${this.clippedVideoScale[0]}, ${this.clippedVideoScale[1]})
    `;
      if (this.settings.webGL) this.projector.cropped = false;
      if (this.settings.videoShadowOpacity != 0 && this.settings.videoShadowSize != 0) {
        this.videoShadowElem.style.display = 'block';
        this.videoShadowElem.style.left = `${unscaledLeft}px`;
        this.videoShadowElem.style.top = `${unscaledTop}px`;
        this.videoShadowElem.style.width = `${unscaledWidth * this.clippedVideoScale[0]}px`;
        this.videoShadowElem.style.height = `${unscaledHeight * this.clippedVideoScale[1]}px`;
        this.videoShadowElem.style.transform = `
        translate3d(0,0,0)
        translate(${unscaledWidth * leftClip}px, ${unscaledHeight * topClip}px)
        scale(${this.videoScale / 100})
      `;
        this.videoShadowElem.style.borderRadius = this.ytdPlayerElem ? getComputedStyle(this.ytdPlayerElem).borderRadius ?? '' : '';
      } else {
        this.videoShadowElem.style.display = '';
      }
      const contrast = this.settings.contrast + (this.isHdr ? this.settings.hdrContrast - 100 : 0);
      const brightness = this.settings.brightness + (this.isHdr ? this.settings.hdrBrightness - 100 : 0);
      const saturation = this.settings.saturation + (this.isHdr ? this.settings.hdrSaturation - 100 : 0);
      this.filterElem.style.filter = `
      ${!this.settings.webGL && blur != 0 ? `blur(${Math.round(this.videoOffset.height * 0.0025 * this.settings.blur2)}px)` : ''}
      ${contrast != 100 ? `contrast(${contrast}%)` : ''}
      ${brightness != 100 ? `brightness(${brightness}%)` : ''}
      ${saturation != 100 ? `saturate(${saturation}%)` : ''}
    `.trim();
      this.srcVideoOffset = {
        top: this.videoOffset.top,
        width: ((_this$vrVideoElem = this.vrVideoElem) === null || _this$vrVideoElem === void 0 ? void 0 : _this$vrVideoElem.width) ?? this.videoElem.videoWidth,
        height: ((_this$vrVideoElem2 = this.vrVideoElem) === null || _this$vrVideoElem2 === void 0 ? void 0 : _this$vrVideoElem2.height) ?? this.videoElem.videoHeight
      };
      this.vrVideoSrcOffset = {
        width: this.videoElem.videoWidth,
        height: this.videoElem.videoHeight
      };
      let pScale;
      if (this.settings.webGL) {
        const relativeBlur = this.settings.resolution / 100 * (this.isHdr ? 0 : this.settings.blur2);
        let pMinSize = this.settings.resolution / 100 * (this.isHdr ? 2 : 1) * (this.settings.detectHorizontalBarSizeEnabled || this.settings.detectVerticalBarSizeEnabled ? 256 : relativeBlur >= 20 ? 128 : relativeBlur >= 10 ? 192 : 256);
        if (this.settings.spread > 200) pMinSize = pMinSize / 2;
        pScale = Math.min(0.5, Math.max(pMinSize / this.srcVideoOffset.width, pMinSize / this.srcVideoOffset.height), Math.min(1024 / this.srcVideoOffset.width, 1024 / this.srcVideoOffset.height));
      } else {
        const pMinSize = Math.max(257, Math.min(512, this.srcVideoOffset.width, this.srcVideoOffset.height));
        pScale = Math.max(pMinSize / this.srcVideoOffset.width, pMinSize / this.srcVideoOffset.height);
      }
      const p = {
        w: Math.ceil(this.srcVideoOffset.width * pScale),
        h: Math.ceil(this.srcVideoOffset.height * pScale)
      };
      if (((_this$p = this.p) === null || _this$p === void 0 ? void 0 : _this$p.w) !== p.w || ((_this$p2 = this.p) === null || _this$p2 === void 0 ? void 0 : _this$p2.h) !== p.h) {
        this.p = p;
      }
      this.projector.resize(this.p.w, this.p.h);
      if (this.projector.webGLVersion === 1) {
        const pbSize = Math.min(512, Math.max(this.srcVideoOffset.width, this.srcVideoOffset.height));
        const pbSizePowerOf2 = Math.pow(2, 1 + Math.ceil(Math.log(pbSize / 2) / Math.log(2)));
        this.projectorBuffer.elem.width = pbSizePowerOf2;
        this.projectorBuffer.elem.height = pbSizePowerOf2;
      } else if (this.projector.webGLVersion === 2) {
        const projectorBufferWidth = this.p.w * 2;
        const projectorBufferHeight = this.p.h * 2;
        if (this.projectorBuffer.elem.width !== projectorBufferWidth || this.projectorBuffer.elem.height !== projectorBufferHeight) {
          this.projectorBuffer.elem.width = projectorBufferWidth;
          this.projectorBuffer.elem.height = projectorBufferHeight;
        }
      } else {
        this.projectorBuffer.elem.width = this.p.w;
        this.projectorBuffer.elem.height = this.p.h;
      }
      const frameBlending = this.settings.frameBlending;
      if (frameBlending) {
        if (!this.previousProjectorBuffer || !this.blendedProjectorBuffer) {
          this.initFrameBlending();
        }
        this.previousProjectorBuffer.elem.width = this.projectorBuffer.elem.width;
        this.previousProjectorBuffer.elem.height = this.projectorBuffer.elem.height;
        this.blendedProjectorBuffer.elem.width = this.projectorBuffer.elem.width;
        this.blendedProjectorBuffer.elem.height = this.projectorBuffer.elem.height;
      }
      const videoOverlayEnabled = this.settings.videoOverlayEnabled;
      const videoOverlay = this.videoOverlay;
      if (videoOverlayEnabled && !videoOverlay) {
        this.initVideoOverlay();
      }
      if (videoOverlayEnabled && frameBlending && !this.previousVideoOverlayBuffer) {
        this.initVideoOverlayWithFrameBlending();
      }
      if (videoOverlayEnabled) this.checkIfNeedToHideVideoOverlay();
      if (videoOverlayEnabled && videoOverlay && !videoOverlay.elem.parentNode) {
        if (this.videoElem) {
          this.videoElem.after(videoOverlay.elem);
        } else {
          if (!this.videoContainerElemMissingThrown) {
            SentryReporter.captureException(new Error('VideoOverlayEnabled but the .html5-video-container element does not exist'));
            this.videoContainerElemMissingThrown = true;
          }
          this.videoContainerElemMissingWarning = true;
          this.settings.setWarning('Unable to sync the video with the ambient light. The html5-video-container element does not exist on the page. This is likely due to a update of the YouTube design. This will probably soon be fixed in a new version.');
        }
      } else if (!videoOverlayEnabled && videoOverlay && videoOverlay.elem.parentNode) {
        videoOverlay.elem.parentNode.removeChild(videoOverlay.elem);
      } else if (this.videoContainerElemMissingWarning) {
        this.settings.setWarning('');
        this.videoContainerElemMissingWarning = false;
      }
      const videoElemStyle = this.videoElem.getAttribute('style') || '';
      if (this.videoDebandingElem) {
        if (this.videoDebandingElem.getAttribute('style') !== videoElemStyle) {
          this.videoDebandingElem.setAttribute('style', videoElemStyle);
        }
        if (!this.videoDebandingElem.isConnected) {
          this.videoContainerElem.appendChild(this.videoDebandingElem);
        }
      }
      if (videoOverlayEnabled && videoOverlay) {
        if (videoOverlay.elem.getAttribute('style') !== videoElemStyle) {
          videoOverlay.elem.setAttribute('style', videoElemStyle);
        }
        let videoOverlayWidth = this.srcVideoOffset.width;
        let videoOverlayHeight = this.srcVideoOffset.height;
        if (this.videoElem.style.width && this.videoElem.style.height) {
          try {
            videoOverlayWidth = Math.min(this.srcVideoOffset.width, Math.round(parseInt(this.videoElem.style.width) * window.devicePixelRatio) || this.videoElem.clientWidth);
            videoOverlayHeight = Math.min(this.srcVideoOffset.height, Math.round(parseInt(this.videoElem.style.height) * window.devicePixelRatio) || this.videoElem.clientHeight);
          } catch {}
          this.videoOverlay.elem.width = videoOverlayWidth;
          this.videoOverlay.elem.height = videoOverlayHeight;
        }
        if (frameBlending) {
          this.videoOverlayBuffer.elem.width = videoOverlayWidth;
          this.videoOverlayBuffer.elem.height = videoOverlayHeight;
          this.previousVideoOverlayBuffer.elem.width = videoOverlayWidth;
          this.previousVideoOverlayBuffer.elem.height = videoOverlayHeight;
        }
      }
      this.resizeCanvasses();
      this.stats.initElems();
      this.sizesChanged = false;
      this.buffersCleared = true;
      return true;
    }
    resetVideoParentElemStyle() {
      this.shouldStyleVideoParentElem = false;
      const videoParentElem = this.videoElem.parentElement;
      if (videoParentElem) {
        videoParentElem.style.transform = '';
        videoParentElem.style.overflow = '';
        videoParentElem.style.width = '';
        videoParentElem.style.height = '';
        videoParentElem.style.marginBottom = '';
        setStyleProperty(videoParentElem, '--video-transform', '');
      }
    }
    updateFixedStyle() {
      var _this$ytdWatchElem2;
      const fixedLayout = ((_this$ytdWatchElem2 = this.ytdWatchElem) === null || _this$ytdWatchElem2 === void 0 ? void 0 : _this$ytdWatchElem2.tagName) === 'YTD-WATCH-FIXIE' && this.view === VIEW_SMALL;
      const enable = this.settings.fixedPosition || fixedLayout;
      document.body.toggleAttribute('data-ambientlight-fixed', enable);
    }
    updateStyles() {
      this.updateFixedStyle();
      let pageBackgroundGreyness = this.settings.pageBackgroundGreyness;
      pageBackgroundGreyness = pageBackgroundGreyness ? `${pageBackgroundGreyness}%` : '';
      setStyleProperty(document.body, '--ytal-page-background-greyness', pageBackgroundGreyness);
      let fillOpacity = this.settings.surroundingContentFillOpacity;
      fillOpacity = fillOpacity !== 10 ? (fillOpacity + 100) / 200 : '';
      setStyleProperty(document.body, '--ytal-fill-opacity', fillOpacity);
      if (this.mastheadElem) {
        let headerFillOpacity = this.settings.headerFillOpacity;
        headerFillOpacity = headerFillOpacity !== 100 ? (headerFillOpacity + 100) / 200 : '';
        setStyleProperty(this.mastheadElem, '--ytal-fill-opacity', headerFillOpacity);
        this.mastheadElem.classList.toggle('ytal-header-transparent', headerFillOpacity !== '');
      }
      let imageOpacity = this.settings.surroundingContentImagesOpacity;
      imageOpacity = imageOpacity !== 100 ? imageOpacity / 100 : '';
      setStyleProperty(document.body, '--ytal-image-opacity', imageOpacity);
      if (this.mastheadElem) {
        let headerImageOpacity = this.settings.headerImagesOpacity;
        headerImageOpacity = imageOpacity !== 100 ? headerImageOpacity / 100 : '';
        setStyleProperty(this.mastheadElem, '--ytal-image-opacity', headerImageOpacity);
      }
      const textAndBtnOnly = this.settings.surroundingContentTextAndBtnOnly;
      const getFilterShadow = (color, size, opacity) => size && opacity ? opacity > 0.5 ? `
          drop-shadow(0 0 ${size}px rgba(${color},${opacity})) 
          drop-shadow(0 0 ${size}px rgba(${color},${opacity}))
        ` : `drop-shadow(0 0 ${size}px rgba(${color},${opacity * 2}))` : '';
      const getTextShadow = (color, size, opacity) => size && opacity ? `
        rgba(${color},${opacity}) 0 0 ${size * 2}px,
        rgba(${color},${opacity}) 0 0 ${size * 2}px
      ` : '';
      if (this.mastheadElem) {
        const headerShadowSize = this.settings.headerShadowSize / 5;
        const headerShadowOpacity = this.settings.headerShadowOpacity / 100;
        this.mastheadElem.classList.toggle('ytal-header-shadow', headerShadowSize && headerShadowOpacity);
        const getHeaderFilterShadow = color => getFilterShadow(color, headerShadowSize, headerShadowOpacity);
        const getHeaderTextShadow = color => getTextShadow(color, headerShadowSize, headerShadowOpacity);
        setStyleProperty(this.mastheadElem, `--ytal-filter-shadow`, !textAndBtnOnly ? getHeaderFilterShadow('0,0,0') : '');
        setStyleProperty(this.mastheadElem, `--ytal-filter-shadow-inverted`, !textAndBtnOnly ? getHeaderFilterShadow('255,255,255') : '');
        setStyleProperty(this.mastheadElem, `--ytal-button-shadow`, textAndBtnOnly ? getHeaderFilterShadow('0,0,0') : '');
        setStyleProperty(this.mastheadElem, `--ytal-button-shadow-inverted`, textAndBtnOnly ? getHeaderFilterShadow('255,255,255') : '');
        setStyleProperty(this.mastheadElem, '--ytal-text-shadow', textAndBtnOnly ? getHeaderTextShadow('0,0,0') : '');
        setStyleProperty(this.mastheadElem, '--ytal-text-shadow-inverted', textAndBtnOnly ? getHeaderTextShadow('255,255,255') : '');
        this.mastheadElem.toggleAttribute('data-ambientlight-text-shadow', textAndBtnOnly);
      }
      const contentShadowSize = this.settings.surroundingContentShadowSize / 5;
      const contentShadowOpacity = this.settings.surroundingContentShadowOpacity / 100;
      const getContentFilterShadow = color => getFilterShadow(color, contentShadowSize, contentShadowOpacity);
      const getContentTextShadow = color => getTextShadow(color, contentShadowSize, contentShadowOpacity);
      setStyleProperty(document.body, `--ytal-filter-shadow`, !textAndBtnOnly ? getContentFilterShadow('0,0,0') : '');
      setStyleProperty(document.body, `--ytal-filter-shadow-inverted`, !textAndBtnOnly ? getContentFilterShadow('255,255,255') : '');
      setStyleProperty(document.body, `--ytal-button-shadow`, textAndBtnOnly ? getContentFilterShadow('0,0,0') : '');
      setStyleProperty(document.body, `--ytal-button-shadow-inverted`, textAndBtnOnly ? getContentFilterShadow('255,255,255') : '');
      setStyleProperty(document.body, '--ytal-text-shadow', textAndBtnOnly ? getContentTextShadow('0,0,0') : '');
      setStyleProperty(document.body, '--ytal-text-shadow-inverted', textAndBtnOnly ? getContentTextShadow('255,255,255') : '');
      document.body.toggleAttribute('data-ambientlight-text-shadow', textAndBtnOnly);
      const videoShadowSize = parseFloat(this.settings.videoShadowSize, 10) / 2 + Math.pow(this.settings.videoShadowSize / 5, 1.77);
      const videoShadowOpacity = this.settings.videoShadowOpacity / 100;
      setStyleProperty(document.body, '--ytal-video-shadow-background', videoShadowSize && videoShadowOpacity ? `rgba(0,0,0,${videoShadowOpacity})` : '');
      setStyleProperty(document.body, '--ytal-video-shadow-box-shadow', videoShadowSize && videoShadowOpacity ? `
          rgba(0,0,0,${videoShadowOpacity}) 0 0 ${videoShadowSize}px,
          rgba(0,0,0,${videoShadowOpacity}) 0 0 ${videoShadowSize}px
        ` : '');
      const videoDebandingStrength = parseFloat(this.settings.videoDebandingStrength);
      if (videoDebandingStrength) {
        if (!this.videoDebandingElem) {
          this.videoDebandingElem = document.createElement('div');
          this.videoDebandingElem.classList.add('ambientlight__video-debanding');
        }
        this.videoDebandingElem.setAttribute('style', this.videoElem.getAttribute('style') || '');
        if (!this.videoDebandingElem.isConnected) {
          this.videoContainerElem.appendChild(this.videoDebandingElem);
        }
      } else if (this.videoDebandingElem) {
        this.videoDebandingElem.remove();
        this.videoDebandingElem = undefined;
      }
      const videoNoiseImageIndex = videoDebandingStrength > 75 ? 3 : videoDebandingStrength > 50 ? 2 : 1;
      const videoNoiseOpacity = videoDebandingStrength / (videoDebandingStrength > 75 ? 100 : videoDebandingStrength > 50 ? 75 : 50);
      setStyleProperty(document.body, '--ytal-video-debanding-background', videoDebandingStrength ? getProceduralNoiseDataUrl(videoNoiseImageIndex) : '');
      setStyleProperty(document.body, '--ytal-video-debanding-opacity', videoDebandingStrength ? videoNoiseOpacity : '');
      const debandingStrength = parseFloat(this.settings.debandingStrength);
      const noiseImageIndex = debandingStrength > 75 ? 3 : debandingStrength > 50 ? 2 : 1;
      const noiseOpacity = debandingStrength / (debandingStrength > 75 ? 100 : debandingStrength > 50 ? 75 : 50);
      setStyleProperty(document.body, '--ytal-debanding-content', debandingStrength ? `''` : '');
      setStyleProperty(document.body, '--ytal-debanding-background', debandingStrength ? getProceduralNoiseDataUrl(noiseImageIndex) : '');
      setStyleProperty(document.body, '--ytal-debanding-opacity', debandingStrength ? noiseOpacity : '');
      setStyleProperty(document.body, '--ytal-debanding-blend-mode', {
        [DEBANDING_BLEND_MODE_LCD]: '',
        [DEBANDING_BLEND_MODE_OLED]: 'overlay'
      }[this.settings.debandingBlendMode]);
    }
    resizeCanvasses() {
      if (this.canvassesInvalidated) {
        this.recreateProjectors();
        this.canvassesInvalidated = false;
      }
      const projectorSize = {
        w: Math.round(this.p.w * this.clippedVideoScale[0]),
        h: Math.round(this.p.h * this.clippedVideoScale[1])
      };
      const ratio = this.p.w > this.p.h ? {
        x: this.p.w / projectorSize.w,
        y: this.p.w / projectorSize.w * (projectorSize.w / projectorSize.h)
      } : {
        x: this.p.h / projectorSize.h * (projectorSize.h / projectorSize.w),
        y: this.p.h / projectorSize.h
      };
      const lastScale = {
        x: 1,
        y: 1
      };
      const minScale = {
        x: 1 / projectorSize.w,
        y: 1 / projectorSize.h
      };
      const scaleStep = this.settings.edge / 100;
      const scales = [];
      for (let i = 0; i < this.levels; i++) {
        const pos = i - this.innerStrength;
        let scaleX = 1;
        let scaleY = 1;
        if (pos > 0) {
          scaleX = 1 + scaleStep * ratio.x * pos;
          scaleY = 1 + scaleStep * ratio.y * pos;
        }
        if (pos < 0) {
          scaleX = 1 - scaleStep * ratio.x * -pos;
          scaleY = 1 - scaleStep * ratio.y * -pos;
          if (scaleX < 0) scaleX = 0;
          if (scaleY < 0) scaleY = 0;
        }
        lastScale.x = scaleX;
        lastScale.y = scaleY;
        scales.push({
          x: Math.max(minScale.x, scaleX),
          y: Math.max(minScale.y, scaleY)
        });
      }
      this.projector.rescale(scales, lastScale, projectorSize, this.barsClip, this.settings);
    }
    updateSizesChanged(checkPosition) {
      if (this.updatedSizesChanged) {
        return;
      }
      this.sizesChanged = this.sizesChanged || this.getSizesChanged(checkPosition);
      this.lastUpdateSizesChanged = performance.now();
      this.sizesInvalidated = false;
      this.updatedSizesChanged = true;
      raf(() => {
        this.updatedSizesChanged = false;
      });
    }
    getSizesChanged(checkPosition = true) {
      var _this$vrVideoElem3, _this$vrVideoElem4, _this$vrVideoSrcOffse, _this$vrVideoSrcOffse2;
      if (this.previousEnabled !== this.settings.enabled) {
        this.previousEnabled = this.settings.enabled;
        return true;
      }
      if (this.srcVideoOffset.width !== (((_this$vrVideoElem3 = this.vrVideoElem) === null || _this$vrVideoElem3 === void 0 ? void 0 : _this$vrVideoElem3.width) ?? this.videoElem.videoWidth) || this.srcVideoOffset.height !== (((_this$vrVideoElem4 = this.vrVideoElem) === null || _this$vrVideoElem4 === void 0 ? void 0 : _this$vrVideoElem4.height) ?? this.videoElem.videoHeight)) {
        return true;
      }
      if (this.isVrVideo && (((_this$vrVideoSrcOffse = this.vrVideoSrcOffset) === null || _this$vrVideoSrcOffse === void 0 ? void 0 : _this$vrVideoSrcOffse.width) !== this.videoElem.videoWidth || ((_this$vrVideoSrcOffse2 = this.vrVideoSrcOffset) === null || _this$vrVideoSrcOffse2 === void 0 ? void 0 : _this$vrVideoSrcOffse2.height) !== this.videoElem.videoHeight)) {
        return true;
      }
      if (this.settings.videoOverlayEnabled && this.videoOverlay && this.videoElem.getAttribute('style') !== this.videoOverlay.elem.getAttribute('style')) {
        return true;
      }
      const noClipOrScale = this.isVrVideo || this.settings.horizontalBarsClipPercentage == 0 && this.settings.verticalBarsClipPercentage == 0 && this.videoScale == 100;
      if (!noClipOrScale) {
        const videoParentElem = this.videoElem.parentElement;
        if (videoParentElem) {
          const videoTransform = videoParentElem.style.getPropertyValue('--video-transform');
          const left = Math.max(0, parseInt(this.videoElem.style.left) || 0);
          const top = Math.max(0, parseInt(this.videoElem.style.top) || 0);
          const scaleX = Math.round(1000 * (1 / this.clippedVideoScale[0])) / 1000;
          const scaleY = Math.round(1000 * (1 / this.clippedVideoScale[1])) / 1000;
          if (videoTransform.indexOf(`translate(${-left}px, ${-top}px)`) === -1 || videoTransform.indexOf(`scale(${scaleX}, ${scaleY})`) === -1) {
            return true;
          }
        }
      }
      if (checkPosition) {
        const projectorsElemRect = this.getElemRect(this.projectorsElem);
        const videoElemRect = this.getElemRect(this.vrVideoElem || this.videoElem);
        const sides = this.getBarClipSides();
        const topExtraOffset = !this.isVrVideo && sides.top ? videoElemRect.height * (sides.top / 100) : 0;
        const bottomExtraOffset = !this.isVrVideo && sides.bottom ? videoElemRect.height * (sides.bottom / 100) : 0;
        const leftExtraOffset = !this.isVrVideo && sides.left ? videoElemRect.width * (sides.left / 100) : 0;
        const rightExtraOffset = !this.isVrVideo && sides.right ? videoElemRect.width * (sides.right / 100) : 0;
        const expectedProjectorsRect = {
          width: videoElemRect.width - leftExtraOffset - rightExtraOffset,
          height: videoElemRect.height - topExtraOffset - bottomExtraOffset,
          top: videoElemRect.top + topExtraOffset,
          left: videoElemRect.left + leftExtraOffset
        };
        if (Math.abs(projectorsElemRect.height - expectedProjectorsRect.height) > 2 || Math.abs(projectorsElemRect.width - expectedProjectorsRect.width) > 2 || Math.abs(projectorsElemRect.top - expectedProjectorsRect.top) > 2 || Math.abs(projectorsElemRect.left - expectedProjectorsRect.left) > 2) {
          return true;
        }
      }
      return false;
    }
    getElemRect(elem) {
      const scrollableRect = (this.clearfixElem.offsetParent || (this.isFullscreen ? document.fullscreenElement || document.body : document.body)).getBoundingClientRect();
      const elemRect = elem.getBoundingClientRect();
      return {
        top: elemRect.top - scrollableRect.top,
        left: elemRect.left - scrollableRect.left,
        width: elemRect.width,
        height: elemRect.height
      };
    }
    scheduleNextFrame() {
      if (this.scheduledNextFrame || !this.canScheduleNextFrame()) return;
      this.scheduleRequestVideoFrame();
      if (this.settings.frameSync == FRAMESYNC_VIDEOFRAMES && this.requestVideoFrameCallbackId && !this.videoIsHidden && !this.settings.frameBlending && !this.settings.frameFading && !this.settings.showFrametimes) return;
      this.scheduledNextFrame = true;
      if (!this.videoIsHidden) {
        requestAnimationFrame(this.onNextFrameWrapped);
      } else {
        const realFramerateLimit = this.getRealFramerateLimit();
        const targetFps = realFramerateLimit > 0
          ? Math.min(Math.max(this.videoFrameRate || 30, 1), realFramerateLimit)
          : Math.max(this.videoFrameRate || 30, 1);
        setTimeout$1(this.scheduleNextFrameDelayed, Math.max(16, Math.round(1000 / targetFps)));
      }
    }
    detectFrameRate(list, count, currentFrameRate, currentFrameTime, update) {
      const time = currentFrameTime || performance.now();
      let fps = 0;
      if (list.length) {
        if (count < list[0].count) {
          list.splice(0, list.length);
        } else {
          const previous = list[0];
          fps = Math.max(0, (count - previous.count) / ((time - previous.time) / 1000));
        }
      }
      list.push({
        count,
        time,
        fps
      });
      if (!update) return currentFrameRate;
      if (list.length < 2) return 0;
      const thresholdTime = time - this.frameCountHistory;
      const thresholdIndex = list.findIndex(i => i.time >= thresholdTime);
      if (thresholdIndex > 0) list.splice(0, thresholdIndex - 1);
      const aligableList = list.filter(i => i.fps);
      if (!aligableList.length) return 0;
      aligableList.sort((a, b) => a.fps - b.fps);
      if (aligableList.length > 10) {
        const bound = Math.floor(aligableList.length / 16);
        aligableList.splice(0, bound);
        aligableList.splice(aligableList.length - bound, bound);
      }
      const difference = Math.min(5, aligableList[aligableList.length - 1].fps - aligableList[0].fps);
      const deleteCount = Math.min(aligableList.length - 2, Math.max(0, Math.floor(aligableList.length * (difference / 5) - 2)));
      if (deleteCount) {
        aligableList.sort((a, b) => a.time - b.time);
        aligableList.splice(0, deleteCount);
      }
      const average = aligableList.reduce((sum, i) => sum + i.fps, 0) / aligableList.length;
      return average;
    }
    detectFrameRates() {
      var _this$chromiumBugVide4;
      const update = performance.now() > (this.previousUpdate || 0) + this.updateStatsInterval;
      if (update) this.previousUpdate = performance.now();
      this.detectDisplayFrameRate(update);
      this.detectAmbientlightFrameRate(update);
      this.detectVideoFrameRate(update);
      if ((_this$chromiumBugVide4 = this.chromiumBugVideoJitterWorkaround) !== null && _this$chromiumBugVide4 !== void 0 && _this$chromiumBugVide4.update) this.chromiumBugVideoJitterWorkaround.update();
    }
    detectVideoFrameRate(update) {
      this.videoFrameRate = this.detectFrameRate(this.videoFrameCounts, this.getVideoFrameCount(), this.videoFrameRate, this.videoFrameTime, update);
      this.videoFrameTime = undefined;
    }
    detectAmbientlightFrameRate(update) {
      this.ambientlightFrameRate = this.detectFrameRate(this.ambientlightFrameCounts, this.ambientlightFrameCount, this.ambientlightFrameRate, this.ambientlightFrameTime, update);
      this.ambientlightFrameTime = undefined;
    }
    getVideoDroppedFrameCount() {
      var _this$videoElem$getVi;
      if (!this.videoElem) return 0;
      return ((_this$videoElem$getVi = this.videoElem.getVideoPlaybackQuality()) === null || _this$videoElem$getVi === void 0 ? void 0 : _this$videoElem$getVi.droppedVideoFrames) || 0;
    }
    getVideoFrameCount() {
      var _this$videoElem$getVi2;
      if (!this.videoElem) return 0;
      const videoPresentedFrames = this.settings.frameSync === FRAMESYNC_VIDEOFRAMES && this.videoPresentedFrames ? this.videoPresentedFrames : 0;
      const totalVideoFrames = ((_this$videoElem$getVi2 = this.videoElem.getVideoPlaybackQuality()) === null || _this$videoElem$getVi2 === void 0 ? void 0 : _this$videoElem$getVi2.totalVideoFrames) || 0;
      return Math.max(videoPresentedFrames, totalVideoFrames);
    }
    async drawAmbientlight(compose) {
      const shouldShow = this.shouldShow();
      if (!shouldShow) {
        if (!this.isHidden) await this.hide();
        return;
      }
      const drawTime = performance.now();
      if (this.isHidden) this.show();
      if (this.atTop && this.isFillingFullscreen && !this.settings.detectHorizontalBarSizeEnabled && !this.settings.detectVerticalBarSizeEnabled && !this.settings.frameBlending && !this.settings.videoOverlayEnabled || this.isControlledByAnotherExtension || this.isVideoHiddenOnWatchPage || this.videoElem.ended || this.videoElem.readyState === 0 || this.videoElem.readyState === 1) return;
      let newVideoFrameCount = this.getVideoFrameCount();
      let hasNewFrame = false;
      if (this.settings.frameSync == FRAMESYNC_VIDEOFRAMES) {
        if (this.videoIsHidden) {
          hasNewFrame = this.previousFrameTime < drawTime - 1000 / Math.max(24, this.videoFrameRate);
        } else {
          if (this.videoFrameCallbackReceived && this.videoFrameCount == newVideoFrameCount) {
            newVideoFrameCount++;
          }
          hasNewFrame = this.videoFrameCallbackReceived;
          this.videoFrameCallbackReceived = false;
          if (!hasNewFrame) {
            hasNewFrame = this.videoFrameCount < newVideoFrameCount;
          }
        }
      } else if (this.settings.frameSync == FRAMESYNC_DECODEDFRAMES) {
        hasNewFrame = this.videoFrameCount < newVideoFrameCount;
      } else if (this.settings.frameSync == FRAMESYNC_DISPLAYFRAMES) {
        hasNewFrame = true;
      }
      hasNewFrame = hasNewFrame || this.buffersCleared || this.isVrVideo;
      const droppedFrames = this.videoFrameCount > 120 && this.videoFrameCount < newVideoFrameCount - 1;
      if (droppedFrames && !this.buffersCleared) {
        this.ambientlightVideoDroppedFrameCount += newVideoFrameCount - (this.videoFrameCount + 1);
      }
      if (newVideoFrameCount > this.videoFrameCount || newVideoFrameCount < this.videoFrameCount - 60) {
        this.videoFrameCount = newVideoFrameCount;
      }
      const detectBarSize = hasNewFrame && (this.settings.detectHorizontalBarSizeEnabled || this.settings.detectVerticalBarSizeEnabled) && !this.isVrVideo;
      const dontDrawAmbientlight = this.atTop && this.isFillingFullscreen || this.settings.spread === 0 && this.settings.blur2 === 0;
      const dontDrawBuffer = dontDrawAmbientlight && !detectBarSize;
      if (this.settings.frameBlending && this.settings.frameBlendingSmoothness) {
        if (!this.previousProjectorBuffer) {
          this.initFrameBlending();
        }
        if (this.settings.videoOverlayEnabled && !this.previousVideoOverlayBuffer) {
          this.initVideoOverlayWithFrameBlending();
        }
        if (hasNewFrame || this.buffersCleared || !this.previousDrawFullAlpha) {
          if (hasNewFrame || this.buffersCleared) {
            if (this.settings.videoOverlayEnabled) {
              this.previousVideoOverlayBuffer.ctx.drawImage(this.videoOverlayBuffer.elem, 0, 0);
              this.videoOverlayBuffer.ctx.drawImage(this.vrVideoElem ?? this.videoElem, 0, 0, this.videoOverlayBuffer.elem.width, this.videoOverlayBuffer.elem.height);
              if (this.buffersCleared) {
                this.previousVideoOverlayBuffer.ctx.drawImage(this.videoOverlayBuffer.elem, 0, 0);
              }
            }
            if (!dontDrawBuffer) {
              if (!this.buffersCleared) {
                this.previousProjectorBuffer.ctx.drawImage(this.projectorBuffer.elem, 0, 0);
              }
              this.projectorBuffer.ctx.clearRect(0, 0, this.projectorBuffer.elem.width, this.projectorBuffer.elem.height);
              this.projectorBuffer.ctx.drawImage(this.vrVideoElem ?? this.videoElem, 0, 0, this.projectorBuffer.elem.width, this.projectorBuffer.elem.height);
              if (this.buffersCleared) {
                this.previousProjectorBuffer.ctx.drawImage(this.projectorBuffer.elem, 0, 0);
              }
            }
          }
          let alpha = 1;
          const ambientlightFrameDuration = 1000 / this.ambientlightFrameRate;
          if (hasNewFrame) {
            this.frameBlendingFrameTimeStart = drawTime - ambientlightFrameDuration / 2;
          }
          if (this.displayFrameRate >= this.videoFrameRate * 1.33) {
            if (hasNewFrame && !this.previousDrawFullAlpha) {
              alpha = 0;
            } else {
              const videoFrameDuration = 1000 / this.videoFrameRate;
              const frameToDrawDuration = drawTime - this.frameBlendingFrameTimeStart;
              const frameToDrawDurationThresshold = (frameToDrawDuration + ambientlightFrameDuration / 2) / (this.settings.frameBlendingSmoothness / 100);
              if (frameToDrawDurationThresshold < videoFrameDuration) {
                alpha = Math.min(1, frameToDrawDuration / (1000 / (this.videoFrameRate / (this.settings.frameBlendingSmoothness / 100) || 1)));
              }
            }
          }
          if (alpha === 1) {
            this.previousDrawFullAlpha = true;
          } else {
            this.previousDrawFullAlpha = false;
          }
          if (this.settings.videoOverlayEnabled && this.videoOverlay && !this.videoOverlay.isHidden) {
            if (alpha !== 1) {
              if (this.videoOverlay.ctx.globalAlpha !== 1) {
                this.videoOverlay.ctx.globalAlpha = 1;
              }
              this.videoOverlay.ctx.drawImage(this.previousVideoOverlayBuffer.elem, 0, 0);
            }
            if (alpha > 0.005) {
              this.videoOverlay.ctx.globalAlpha = alpha;
              this.videoOverlay.ctx.drawImage(this.videoOverlayBuffer.elem, 0, 0);
            }
            this.videoOverlay.ctx.globalAlpha = 1;
          }
          if (!dontDrawAmbientlight) {
            if (alpha !== 1) {
              if (this.blendedProjectorBuffer.ctx.globalAlpha !== 1) this.blendedProjectorBuffer.ctx.globalAlpha = 1;
              this.blendedProjectorBuffer.ctx.drawImage(this.previousProjectorBuffer.elem, 0, 0);
            }
            if (alpha > 0.005) {
              this.blendedProjectorBuffer.ctx.globalAlpha = alpha;
              this.blendedProjectorBuffer.ctx.drawImage(this.projectorBuffer.elem, 0, 0);
            }
            this.blendedProjectorBuffer.ctx.globalAlpha = 1;
            this.projector.draw(this.blendedProjectorBuffer.elem);
          }
        }
      } else {
        if (!hasNewFrame && !this.settings.frameFading) return;
        if (this.settings.videoOverlayEnabled && this.videoOverlay && !this.videoOverlay.isHidden) {
          if (this.enableChromiumBug1092080Workaround) {
            this.videoOverlay.ctx.clearRect(0, 0, this.videoOverlay.elem.width, this.videoOverlay.elem.height);
          }
          this.videoOverlay.ctx.drawImage(this.vrVideoElem ?? this.videoElem, 0, 0, this.videoOverlay.elem.width, this.videoOverlay.elem.height);
        }
        const shouldDrawDirectlyFromVideoElem = this.shouldDrawDirectlyFromVideoElem();
        if (!dontDrawBuffer) {
          if (!shouldDrawDirectlyFromVideoElem) {
            this.projectorBuffer.ctx.drawImage(this.vrVideoElem ?? this.videoElem, 0, 0, this.projectorBuffer.elem.width, this.projectorBuffer.elem.height);
          }
          if (!dontDrawAmbientlight) {
            if (!shouldDrawDirectlyFromVideoElem) {
              this.projector.draw(this.projectorBuffer.elem);
            } else {
              this.projector.draw(this.vrVideoElem ?? this.videoElem);
            }
          }
        }
      }
      this.buffersCleared = false;
      if (!dontDrawBuffer || this.settings.videoOverlayEnabled) {
        this.ambientlightFrameCount++;
        this.ambientlightFrameTime = compose;
      }
      this.previousDrawTime = drawTime;
      if (hasNewFrame) {
        this.previousFrameTime = drawTime;
      }
      if (this.enableMozillaBug1606251Workaround) {
        this.containerElem.style.transform = `translateZ(${this.ambientlightFrameCount % 10}px)`;
      }
      if (hasNewFrame && !dontDrawBuffer && this.projectorBuffer && this.projectorBuffer.elem &&
          typeof window !== 'undefined' && window.YLG_TINT &&
          typeof window.YLG_TINT.ingestCanvasIfNeeded === 'function' &&
          (!detectBarSize || typeof window.YLG_TINT.isFedByAmbient !== 'function' || !window.YLG_TINT.isFedByAmbient())) {
        try { window.YLG_TINT.ingestCanvasIfNeeded(this.projectorBuffer.elem); } catch (_) {}
      }
      return {
        hasNewFrame,
        detectBarSize
      };
    }
    checkIfNeedToHideVideoOverlay() {
      if (!this.videoOverlay) return;
      if (!this.hideVideoOverlayCache) {
        this.hideVideoOverlayCache = {
          prevAmbientlightVideoDroppedFrameCount: this.ambientlightVideoDroppedFrameCount,
          framesInfo: [],
          isHiddenChangeTimestamp: 0
        };
      }
      let {
        prevAmbientlightVideoDroppedFrameCount,
        framesInfo,
        isHiddenChangeTimestamp
      } = this.hideVideoOverlayCache;
      const newFramesDropped = Math.max(0, this.ambientlightVideoDroppedFrameCount - prevAmbientlightVideoDroppedFrameCount);
      this.hideVideoOverlayCache.prevAmbientlightVideoDroppedFrameCount = this.ambientlightVideoDroppedFrameCount;
      framesInfo.push({
        time: performance.now(),
        framesDropped: newFramesDropped
      });
      const frameDropTimeLimit = performance.now() - 2000;
      framesInfo = framesInfo.filter(info => info.time > frameDropTimeLimit);
      this.hideVideoOverlayCache.framesInfo = framesInfo;
      let hide = this.videoElem.paused || this.videoElem.seeking || this.videoIsHidden || this.isFillingFullscreen && this.atTop && !this.settings.frameBlending;
      const syncThreshold = this.settings.videoOverlaySyncThreshold;
      if (!hide && syncThreshold !== 100) {
        if (framesInfo.length < 5) {
          hide = true;
        } else {
          const droppedFramesCount = framesInfo.reduce((sum, info) => sum + info.framesDropped, 0);
          const droppedFramesThreshold = this.videoFrameRate * 2 * (syncThreshold / 100);
          hide = droppedFramesCount > droppedFramesThreshold;
        }
      }
      if (hide) {
        if (!this.videoOverlay.isHidden) {
          this.videoOverlay.elem.classList.add('ambientlight__video-overlay--hide');
          this.videoOverlay.isHidden = true;
          this.hideVideoOverlayCache.isHiddenChangeTimestamp = performance.now();
          this.stats.update();
        }
      } else if (syncThreshold == 100 || isHiddenChangeTimestamp + 2000 < performance.now()) {
        if (this.videoOverlay.isHidden) {
          this.videoOverlay.elem.classList.remove('ambientlight__video-overlay--hide');
          this.videoOverlay.isHidden = false;
          this.hideVideoOverlayCache.isHiddenChangeTimestamp = performance.now();
          this.stats.update();
        }
      }
    }
    async enable(initial = false) {
      if (!initial) {
        this.settings.set('enabled', true, true);
      }
      await this.start(initial);
    }
    async disable() {
      if (this.pendingStart) return;
      this.settings.set('enabled', false, true);
      this.updateKeywordsToPreventTheaterScaling();
      await this.hide();
    }
    async hide() {
      var _this$chromiumBugVide5, _this$videoOverlay, _this$videoOverlay$el, _this$videoDebandingE;
      if (this.isHidden) return;
      this.isHidden = true;
      if ((_this$chromiumBugVide5 = this.chromiumBugVideoJitterWorkaround) !== null && _this$chromiumBugVide5 !== void 0 && _this$chromiumBugVide5.update) this.chromiumBugVideoJitterWorkaround.update();
      const toDark = this.theming.shouldBeDarkTheme(false);
      await injectedScript.postAndReceiveMessage('hide', {
        toDark,
        ytdAppElemBackground: toDark ? '#000' : '#fff'
      });
      await this.theming.updateTheme();
      if (this.isVrVideo) this.disposeVR();
      if ((_this$videoOverlay = this.videoOverlay) !== null && _this$videoOverlay !== void 0 && (_this$videoOverlay$el = _this$videoOverlay.elem) !== null && _this$videoOverlay$el !== void 0 && _this$videoOverlay$el.isConnected) {
        this.videoOverlay.elem.remove();
      }
      if ((_this$videoDebandingE = this.videoDebandingElem) !== null && _this$videoDebandingE !== void 0 && _this$videoDebandingE.isConnected) {
        this.videoDebandingElem.remove();
      }
      this.resetVideoParentElemStyle();
      this.clear();
      this.stats.hide();
      this.updateLayoutPerformanceImprovements();
      await this.updateSizes();
    }
    async show() {
      if (!this.isHidden) return;
      this.isHidden = false;
      const toDark = this.theming.shouldBeDarkTheme(true);
      await injectedScript.postAndReceiveMessage('show', {
        toDark,
        ytdAppElemBackground: toDark ? '#000' : '#fff',
        hideScrollbar: this.settings.hideScrollbar,
        relatedScrollbar: this.settings.relatedScrollbar,
        immersiveMode: this.shouldEnableImmersiveMode()
      });
      wrapErrorHandler(async function afterShow() {
        var _this$chromiumBugVide6;
        if (this.settings.layoutPerformanceImprovements) this.updateLayoutPerformanceImprovements();
        const updateDocument = this.handleDocumentVisibilityChange();
        await this.theming.updateTheme();
        await updateDocument;
        try {
          await new Promise(resolve => raf(resolve));
          const menu = document.querySelector('ytd-menu-renderer[has-flexible-items]');
          if (menu !== null && menu !== void 0 && menu.onStamperFinished) {
            menu.onStamperFinished();
          }
        } catch {}
        if ((_this$chromiumBugVide6 = this.chromiumBugVideoJitterWorkaround) !== null && _this$chromiumBugVide6 !== void 0 && _this$chromiumBugVide6.update) this.chromiumBugVideoJitterWorkaround.update();
      }.bind(this))();
    }
    async updateImmersiveMode() {
      const html = document.documentElement;
      const enabled = html.getAttribute('data-ambientlight-immersive') != null;
      const enable = this.shouldEnableImmersiveMode();
      if (enabled === enable) return;
      await injectedScript.postAndReceiveMessage('update-immersive-mode', enable);
    }
  }

  class ContentScript {
    constructor() {
      this.globalListener = void 0;
      this.listeners = [];
      this.addMessageListener = (type, handler) => {
        if (!this.globalListener) {
          this.globalListener = wrapErrorHandler(function contentScriptMessageListenerGlobal(event) {
            if (!event.detail || typeof event.detail !== 'string') return;
            const detail = JSON.parse(event.detail);
            if (!isSameWindowMessage || (detail === null || detail === void 0 ? void 0 : detail.contentScript) !== extensionId || !(detail !== null && detail !== void 0 && detail.type)) return;
            for (const listener of this.listeners) {
              listener(detail);
            }
          }.bind(this), true);
          document.addEventListener('ytal-message', this.globalListener);
        }
        const listener = wrapErrorHandler(function contentScriptMessageListener(detail) {
          if (detail.type !== type) return;
          handler(detail === null || detail === void 0 ? void 0 : detail.message);
        }.bind(this), true);
        this.listeners.push(listener);
        return listener;
      };
      this.removeMessageListener = listener => {
        const index = this.listeners.indexOf(listener);
        if (index !== -1) {
          this.listeners.splice(index, 1);
        }
        if (this.globalListener && this.listeners.length === 0) {
          document.removeEventListener('ytal-message', this.globalListener, true);
          this.globalListener = undefined;
        }
      };
      this.postMessage = (type, message) => {
        const event = new CustomEvent('ytal-message', {
          detail: JSON.stringify({
            type,
            message,
            injectedScript: extensionId
          })
        });
        return document.dispatchEvent(event);
      };
    }
  }
  const contentScript = new ContentScript();

  setErrorHandler(ex => SentryReporter.captureException(ex));
  const initVersionAndCrashOptions = wrapErrorHandler(async function initVersionAndCrashOptions() {
    setVersion(getVersion());
    setCrashOptions(defaultCrashOptions);
  });
  let errorEvents;
  const initErrorEvents = wrapErrorHandler(function initErrorEvents() {
    if (!errorEvents) {
      errorEvents = new ErrorEvents();
    }
  });
  const logErrorEventWithPageTrees = (message, details = {}) => {
    if (!isWatchPageUrl()) return;
    if (isVideoInKnownInvalidLocation()) return;
    details = {
      ...details,
      ...getPageElems()
    };
    errorEvents.add(message, details);
  };
  const isVideoInKnownInvalidLocation = () => {
    const ytdAppPlayerVideoElem = () => document.querySelector('ytd-app > #container.ytd-player video.html5-main-video');
    const playerApiVideoElem = () => document.querySelector('#player-api video.html5-main-video');
    const ytPlayerManagerVideoElem = () => document.querySelector('yt-player-manager video.html5-main-video');
    const ytdInlinePreviewPlayerVideoElem = () => document.querySelector('#inline-preview-player video.html5-main-video');
    const ytdBrowseVideoElem = () => document.querySelector('ytd-browse video.html5-main-video');
    const ytdMiniplayerVideoElem = () => document.querySelector('ytd-miniplayer video.html5-main-video');
    const channelPlayerVideoElem = () => document.querySelector('ytd-channel-video-player-renderer video.html5-main-video');
    const isInShorts = () => document.querySelector('ytd-shorts video.html5-main-video');
    const isControlledByAnotherExtension = () => document.querySelector('.html5-video-container video.stefanvdvideotop');
    const outsideYtdAppVideoElem = () => document.querySelector('html > *:not(body) video.html5-main-video, body > *:not(ytd-app) video.html5-main-video, body > video.html5-main-video');
    return !!(ytdAppPlayerVideoElem() || playerApiVideoElem() || ytPlayerManagerVideoElem() || ytdInlinePreviewPlayerVideoElem() || ytdBrowseVideoElem() || ytdMiniplayerVideoElem() || channelPlayerVideoElem() || isInShorts() || isControlledByAnotherExtension() || outsideYtdAppVideoElem());
  };
  let detachedVideoObserver = null;
  const rebindDetachedVideoObserver = () => {
    const al = window.ambientlight;
    if (!al) return;
    if (!detachedVideoObserver && typeof MutationObserver === 'function') {
      detachedVideoObserver = new MutationObserver(wrapErrorHandler(function onScopedVideoContainerMutation() {
        checkDetachedVideo();
      }, true));
    }
    if (!detachedVideoObserver) return;
    detachedVideoObserver.disconnect();
    const targets = [];
    if (al.videoContainerElem && al.videoContainerElem.isConnected) targets.push(al.videoContainerElem);
    if (al.videoPlayerElem && al.videoPlayerElem.isConnected && targets.indexOf(al.videoPlayerElem) === -1) {
      targets.push(al.videoPlayerElem);
    }
    for (const target of targets) {
      detachedVideoObserver.observe(target, { childList: true });
    }
  };
  const checkDetachedVideo = wrapErrorHandler(function checkDetachedVideo() {
    if (!window.ambientlight || !isWatchPageUrl()) return;
    const videoElem = window.ambientlight.videoElem;
    const ytdAppElem = window.ambientlight.ytdAppElem ?? document.body;
    const isDetached = !videoElem || !(ytdAppElem !== null && ytdAppElem !== void 0 && ytdAppElem.contains(videoElem)) || !document.contains(ytdAppElem);
    if (!isDetached) {
      if (errorEvents && errorEvents.list.length) errorEvents.list = [];
      return;
    }
    if (!document.querySelector('video')) return;
    const newVideoElem = document.body !== ytdAppElem
      ? document.querySelector(watchSelectors.map(selector => `ytd-app #content.ytd-app ${selector} video.html5-main-video`).join(', '))
      : ytdAppElem.querySelector('video.html5-main-video');
    if (!newVideoElem) return;
    if (document.body !== ytdAppElem && newVideoElem.closest('ytd-app') !== ytdAppElem) return;
    if (videoElem !== newVideoElem) {
      const nextPlayer = newVideoElem.closest('.html5-video-player');
      if (nextPlayer && nextPlayer !== window.ambientlight.videoPlayerElem) {
        window.ambientlight.videoPlayerElem = nextPlayer;
        nextPlayer.dataset.ytalElem = 'video-player';
      }
      const nextContainer = newVideoElem.closest('.html5-video-container');
      if (nextContainer) {
        window.ambientlight.videoContainerElem = nextContainer;
      }
      window.ambientlight.initVideoElem(newVideoElem);
      rebindDetachedVideoObserver();
    }
    window.ambientlight.start();
    if (errorEvents && errorEvents.list.length) errorEvents.list = [];
  }, true);
  const detectDetachedVideo = () => {
    if (window.ambientlight) {
      window.ambientlight.syncDetachedVideo = checkDetachedVideo;
      rebindDetachedVideoObserver();
    }
    if (typeof window !== 'undefined' && window.YLG_NAV && typeof window.YLG_NAV.onNavigation === 'function') {
      window.YLG_NAV.onNavigation(() => { checkDetachedVideo(); });
    }
  };
  const waitForVideoInteraction = async videoElem => {
    if (videoElem.readyState > 2 && !videoElem.paused && !videoElem.ended) return;
    await new Promise((resolve, reject) => {
      try {
        const onInteraction = () => {
          off(videoElem, 'playing', onInteraction);
          off(window, 'click', onInteraction);
          resolve();
        };
        on(videoElem, 'playing', onInteraction, {
          once: true
        });
        on(window, 'click', onInteraction, {
          once: true
        });
      } catch (ex) {
        reject(ex);
      }
    });
  };
  let initAmbientlightPromise = null;
  const tryInitAmbientlight = async () => {
    if (window.ambientlight) return true;
    if (initAmbientlightPromise) return initAmbientlightPromise;
    if (!isWatchPageUrl()) return;
    if (!document.querySelector('video')) return;
    const isEmbed = isEmbedPageUrl();
    let videoElem;
    let ytdAppElem;
    let ytdWatchElem;
    let mastheadElem;
    if (isEmbed) {
      videoElem = document.querySelector('#player .html5-video-player .html5-video-container video.html5-main-video');
      if (!videoElem) {
        logErrorEventWithPageTrees('initialize - not found yet: #player .html5-video-player .html5-video-container video.html5-main-video');
        return;
      }
    } else {
      videoElem = document.querySelector(watchSelectors.map(selector => `ytd-app #content.ytd-app ${selector} .html5-video-player .html5-video-container video.html5-main-video`).join(', '));
      if (!videoElem) {
        logErrorEventWithPageTrees('initialize - not found yet: ytd-app ytd-watch-... .html5-video-player .html5-video-container video.html5-main-video');
        return;
      }
      ytdAppElem = document.querySelector('ytd-app');
      if (!ytdAppElem) {
        logErrorEventWithPageTrees('initialize - not found yet: ytd-app');
        return;
      }
      const contentElem = document.querySelector('#content.ytd-app');
      if (!contentElem) {
        logErrorEventWithPageTrees('initialize - not found yet: #content.ytd-app');
        return;
      }
      ytdWatchElem = document.querySelector(watchSelectors.map(selector => `ytd-app ${selector}`).join(', '));
      if (!ytdWatchElem) {
        logErrorEventWithPageTrees(`initialize - not found yet: ytd-app ytd-watch-...`);
        return;
      }
      mastheadElem = document.querySelector('ytd-app #masthead-container');
      if (!mastheadElem) {
        logErrorEventWithPageTrees('initialize - not found yet: #masthead-container');
        return;
      }
    }
    const promise = (async () => {
      if (isEmbed) {
        var _document$body;
        await waitForVideoInteraction(videoElem);
        if (!((_document$body = document.body) !== null && _document$body !== void 0 && _document$body.contains(videoElem))) return;
        window.ambientlight = await new Ambientlight(videoElem);
        await window.YLG_AMBIENT_VENDOR.attach(window.ambientlight);
        errorEvents.list = [];
        detectDetachedVideo();
        return true;
      }
      window.ambientlight = await new Ambientlight(videoElem, ytdAppElem, ytdWatchElem, mastheadElem);
      await window.YLG_AMBIENT_VENDOR.attach(window.ambientlight);
      errorEvents.list = [];
      detectDetachedVideo();
      detectPageTransitions(ytdAppElem);
      if (!window.ambientlight.isOnVideoPage) {
        detectWatchPageVideo(ytdAppElem);
      }
      return true;
    })();
    initAmbientlightPromise = promise;
    try {
      return await promise;
    } finally {
      if (initAmbientlightPromise === promise) {
        initAmbientlightPromise = null;
      }
    }
  };
  const getWatchPageViewObserver = function initGetWatchPageViewObserver() {
    let observer;
    return function getWatchPageViewObserver() {
      if (!observer) {
        observer = new MutationObserver(wrapErrorHandler(function watchPageViewObserved() {
          startIfWatchPageHasVideo();
        }, true));
      }
      return observer;
    };
  }();
  const detectWatchPageVideo = ytdAppElem => {
    getWatchPageViewObserver().observe(ytdAppElem, {
      childList: true,
      subtree: true
    });
  };
  const startIfWatchPageHasVideo = () => {
    if (!isWatchPageUrl() || window.ambientlight.isOnVideoPage) {
      getWatchPageViewObserver().disconnect();
      return;
    }
    const videoElem = document.querySelector(watchSelectors.map(selector => `ytd-app ${selector} video.html5-main-video`).join(', '));
    if (!videoElem) return;
    getWatchPageViewObserver().disconnect();
    window.ambientlight.isOnVideoPage = true;
    window.ambientlight.start();
  };
  const detectPageTransitions = ytdAppElem => {
    const onPageTransition = wrapErrorHandler(async function onYtNavigateFinish() {
      if (!window.ambientlight) return;
      getWatchPageViewObserver().disconnect();
      if (isWatchPageUrl()) {
        checkDetachedVideo();
        startIfWatchPageHasVideo();
        if (!window.ambientlight.isOnVideoPage) {
          detectWatchPageVideo(ytdAppElem);
        }
      } else {
        if (window.ambientlight.isOnVideoPage) {
          window.ambientlight.isOnVideoPage = false;
          await window.ambientlight.hide();
        }
      }
    }, true);
    on(document, 'yt-navigate-finish yt-page-data-updated', onPageTransition, undefined, true);
    on(window, 'yt-navigate-finish popstate', onPageTransition, undefined, true);
    if (typeof window !== 'undefined' && window.YLG_NAV && typeof window.YLG_NAV.onNavigation === 'function') {
      window.YLG_NAV.onNavigation(() => { onPageTransition(); });
    }
  };
  let waitingForYtdApp = false;
  const loadAmbientlight = async () => {
    if ((typeof location !== 'undefined' && location && location.hostname === 'music.youtube.com') ||
        (typeof document !== 'undefined' && document && typeof document.querySelector === 'function' && document.querySelector('ytmusic-app'))) return;
    if (window.ambientlight) return;
    if (document.querySelector('#player-control-container')) return;
    let observerTarget = document.querySelector('ytd-app');
    if (!observerTarget) {
      if (isEmbedPageUrl()) {
        observerTarget = document.documentElement;
      } else {
        const otherAppElems = getOtherUnknownAppElems();
        if (otherAppElems.length) {
          const selectorTree = getSelectorTreeString(otherAppElems.map(elem => elem.tagName).join(','));
          throw new AmbientlightError('Found one or more *-app elements but cannot find desktop app element: ytd-app', selectorTree);
        }
        if (!waitingForYtdApp && typeof MutationObserver === 'function') {
          const waitRoot = document.body || document.documentElement;
          if (waitRoot) {
            waitingForYtdApp = true;
            const appObserver = new MutationObserver(wrapErrorHandler(function waitYtdApp(_, obs) {
              if (window.ambientlight) {
                waitingForYtdApp = false;
                obs.disconnect();
                return;
              }
              if (document.querySelector('ytd-app')) {
                waitingForYtdApp = false;
                obs.disconnect();
                loadAmbientlight();
              }
            }, true));
            appObserver.observe(waitRoot, { childList: true, subtree: true });
          }
        }
        return;
      }
    }
    if (await tryInitAmbientlight()) return;
    let initializing = false;
    let tryAgain = true;
    let observing = false;
    let cleanedUp = false;
    let unsubNav = null;
    let unsubWake = null;
    const cleanupBootListeners = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      if (observing) {
        observer.disconnect();
        observing = false;
      }
      off(document, 'yt-navigate-start yt-navigate-finish yt-page-data-updated', armWatchObserver);
      off(window, 'yt-navigate-start yt-navigate-finish yt-page-data-updated popstate', armWatchObserver);
      if (unsubNav) { try { unsubNav(); } catch (_) {} unsubNav = null; }
      if (unsubWake) { try { unsubWake(); } catch (_) {} unsubWake = null; }
    };
    const observer = new MutationObserver(wrapErrorHandler(async function ytdAppObserved(mutationsList, obs) {
      if (initializing) {
        tryAgain = true;
        return;
      }
      if (window.ambientlight) {
        cleanupBootListeners();
        return;
      }
      if (!isWatchPageUrl()) {
        obs.disconnect();
        observing = false;
        return;
      }
      initializing = true;
      try {
        if (await tryInitAmbientlight()) {
          cleanupBootListeners();
        } else {
          while (tryAgain && !window.ambientlight && isWatchPageUrl()) {
            tryAgain = false;
            if (await tryInitAmbientlight()) {
              cleanupBootListeners();
              tryAgain = false;
            }
          }
          initializing = false;
        }
      } catch (ex) {
        obs.disconnect();
        observing = false;
        initializing = false;
        throw ex;
      }
    }, true));
    const armWatchObserver = () => {
      if (window.ambientlight) {
        cleanupBootListeners();
        return;
      }
      if (!isWatchPageUrl()) {
        if (observing) { observer.disconnect(); observing = false; }
        return;
      }
      tryInitAmbientlight().then(ready => {
        if (ready || window.ambientlight) {
          cleanupBootListeners();
          return;
        }
        if (!isWatchPageUrl()) {
          if (observing) { observer.disconnect(); observing = false; }
          return;
        }
        if (!observing) {
          observing = true;
          observer.observe(observerTarget, { childList: true, subtree: true });
        }
      });
    };
    on(document, 'yt-navigate-start yt-navigate-finish yt-page-data-updated', armWatchObserver, undefined, true);
    on(window, 'yt-navigate-start yt-navigate-finish yt-page-data-updated popstate', armWatchObserver, undefined, true);
    if (typeof window !== 'undefined' && window.YLG_NAV && typeof window.YLG_NAV.onNavigation === 'function') {
      unsubNav = window.YLG_NAV.onNavigation(() => { armWatchObserver(); });
    }
    if (typeof window !== 'undefined' && window.YLG_AMBIENT_VENDOR && typeof window.YLG_AMBIENT_VENDOR.registerWake === 'function') {
      unsubWake = window.YLG_AMBIENT_VENDOR.registerWake(armWatchObserver);
    }
    armWatchObserver();
  };
  const onLoad = wrapErrorHandler(async function onLoadCallback() {
    if (typeof location !== 'undefined' && location && location.hostname === 'music.youtube.com') return;
    if (window.ambientlight !== undefined) return;
    if (window.YLG_AMBIENT_VENDOR && typeof window.YLG_AMBIENT_VENDOR.waitUntilEnabled === 'function') {
      await window.YLG_AMBIENT_VENDOR.waitUntilEnabled();
    }
    if (document.readyState === 'loading') {
      await new Promise(resolve => {
        document.addEventListener('DOMContentLoaded', resolve, {
          once: true
        });
      });
    }
    if (window.ambientlight !== undefined) return;
    initErrorEvents();
    initVersionAndCrashOptions();
    window.ambientlight = false;
    await loadAmbientlight();
  });
  (function setup() {
    try {
      onLoad();
    } catch (ex) {
      SentryReporter.captureException(ex);
    }
  })();

})();
