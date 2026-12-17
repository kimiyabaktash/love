import { skySession } from '../../core/session.js'
import { SectionArt } from '../../core/ui/section.js';
import { TimeConvertCard } from './time-convert.js';
import { Starfield } from './night-sky.js';
import { loadWeatherArt } from './weather-assets.js';
import { WORLD_LAND_PATH, IRAN_PATH, CANADA_PATH, mapProject } from './map.js';
import { DEFAULT_CITIES, PRAYER_LABELS, PRAYER_METHODS, SEASON_LABELS, bearingDeg, cityDateKey, compassLabel, dayPhase, DAY_PHASE_ICON, fetchWeather, fmtClock, haversineKm, minutesOfDayIn, moonPhase, moonRiseSet, nextPrayer, prayerTimes, searchCities, seasonInfo, sunArc, tzOffsetMinutes, upcomingSeasonalDays, weatherArtKey, weatherLabel, weatherScene } from './logic.js';
const load = (key, fallback) => {
  try {
    const v = JSON.parse(skySession.getItem(key) || 'null');
    return v !== null && v !== void 0 ? v : fallback;
  } catch {
    return fallback;
  }
};
const faNum = (v, fa) => fa ? String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(v);
const durLabel = (minutes, fa) => {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (fa) return h ? faNum(h, true) + ' ساعت' + (r ? ' و ' + faNum(r, true) + ' دقیقه' : '') : faNum(r, true) + ' دقیقه';
  return h ? h + 'h' + (r ? ' ' + r + 'm' : '') : r + 'm';
};

// Golden dotted arc along the real great-circle route between the cities.
const greatCirclePath = (a, b) => {
  const rad = Math.PI / 180;
  const va = [Math.cos(a.lat * rad) * Math.cos(a.lon * rad), Math.cos(a.lat * rad) * Math.sin(a.lon * rad), Math.sin(a.lat * rad)];
  const vb = [Math.cos(b.lat * rad) * Math.cos(b.lon * rad), Math.cos(b.lat * rad) * Math.sin(b.lon * rad), Math.sin(b.lat * rad)];
  const dot = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-6) return '';
  let d = '';
  let prevX = null;
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const ka = Math.sin((1 - t) * omega) / Math.sin(omega);
    const kb = Math.sin(t * omega) / Math.sin(omega);
    const x = ka * va[0] + kb * vb[0];
    const y = ka * va[1] + kb * vb[1];
    const z = ka * va[2] + kb * vb[2];
    const lat = Math.asin(Math.max(-1, Math.min(1, z))) / rad;
    const lon = Math.atan2(y, x) / rad;
    const pt = mapProject(lat, lon);
    d += (prevX == null || Math.abs(pt.x - prevX) > 180 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1);
    prevX = pt.x;
  }
  return d;
};
function useWeather(city) {
  const [weather, setWeather] = ViewState.state(() => load('us-sky-weather-' + city.id, null));
  const [error, setError] = ViewState.state(false);
  const [stale, setStale] = ViewState.state(false);
  ViewState.watch(() => {
    let alive = true;
    setWeather(load('us-sky-weather-' + city.id, null));
    fetchWeather(city).then(w => {
      if (!alive) return;
      setWeather(w);
      setError(false);
      setStale(false);
      try {
        skySession.setItem('us-sky-weather-' + city.id, JSON.stringify(w));
      } catch {/* cache is best-effort */}
    }).catch(() => {
      if (alive) {
        setError(true);
        setStale(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [city.id, city.lat, city.lon, city.tz]); // eslint-disable-line react-hooks/exhaustive-deps
  return {
    weather,
    error,
    stale
  };
}

// Watercolor scene behind a city card's text: the picture follows the
// city's real weather and its own day/night phase, loaded lazily like the
// header banners; the phase gradient shows until the art arrives.
const sceneOf = w => w ? weatherScene(w.code, w.temp) : null;
const artKeyOf = (w, phase) => weatherArtKey(sceneOf(w), phase);
const artClass = (w, phase) => ' sky-art-' + artKeyOf(w, phase);
function useWeatherArt(keys) {
  const joined = keys.join(',');
  ViewState.watch(() => {
    joined.split(',').filter(Boolean).forEach(loadWeatherArt);
  }, [joined]);
}
export function SkyHomeCard({
  language,
  onOpen
}) {
  var _PRAYER_LABELS$find, _PRAYER_LABELS$find2;
  const fa = language === 'fa';
  const cities = load('us-sky-cities', DEFAULT_CITIES);
  const [now, setNow] = ViewState.state(() => new Date());
  ViewState.watch(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const w0 = useWeather(cities[0]);
  const w1 = useWeather(cities[1]);
  const weathers = [w0.weather, w1.weather];
  const methods = load('us-sky-methods', ['tehran', 'isna']);
  const next = cities.map((city, i) => nextPrayer(prayerTimes(city, methods[i], now), minutesOfDayIn(city.tz, now)));
  const nearest = next[0].inMinutes <= next[1].inMinutes ? 0 : 1;
  const phases = cities.map((city, i) => dayPhase(prayerTimes(city, methods[i], now), minutesOfDayIn(city.tz, now)));
  useWeatherArt(cities.map((_city, i) => artKeyOf(weathers[i], phases[i])));
  const clock = tz => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: tz
  }).format(now);
  return Dom.element("button", {
    type: "button",
    className: "sky-home-card",
    onClick: onOpen,
    "aria-label": fa ? 'آسمان عشق؛ ساعت و هوای هر دو نفر' : 'Sky of Love; time and weather for both',
    children: [Dom.element("span", {
      className: "sky-home-title",
      children: [Dom.element("span", {
        "aria-hidden": "true",
        children: "\u2600\uFE0F\uD83C\uDF19"
      }), " ", fa ? 'آسمان عشق' : 'Sky of Love']
    }), Dom.element("span", {
      className: "sky-home-cities",
      children: cities.map((city, i) => Dom.element("span", {
        className: 'sky-home-city sky-phase-' + phases[i] + artClass(weathers[i], phases[i]) + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin'),
        children: [Dom.element("small", {
          children: [i === 0 ? '🩷' : '🩵', " ", fa ? city.nameFa : city.nameEn, " ", Dom.element("span", {
            "aria-hidden": "true",
            children: [DAY_PHASE_ICON[phases[i]], phases[i] === 'night' ? '⭐' : '']
          })]
        }), Dom.element("b", {
          children: clock(city.tz)
        }), Dom.element("small", {
          children: weathers[i] ? weatherLabel(weathers[i].code, fa).icon + ' ' + faNum(weathers[i].temp, fa) + '° ' + weatherLabel(weathers[i].code, fa).label : fa ? 'هوای امروز…' : "Today's weather…"
        })]
      }, city.id + i))
    }), Dom.element("span", {
      className: "sky-home-next",
      children: fa ? Dom.element(Dom.group, {
        children: ["\uD83D\uDD4C ", (_PRAYER_LABELS$find = PRAYER_LABELS.find(p => p.key === next[nearest].key)) === null || _PRAYER_LABELS$find === void 0 ? void 0 : _PRAYER_LABELS$find.fa, " ", cities[nearest].nameFa, " \u062A\u0627 ", durLabel(next[nearest].inMinutes, true), " \u062F\u06CC\u06AF\u0647 \xB7 \u0628\u0631\u0627\u06CC \u062F\u06CC\u062F\u0646 \u0622\u0633\u0645\u0627\u0646 \u0639\u0634\u0642 \u0628\u0632\u0646 \uD83D\uDC97"]
      }) : Dom.element(Dom.group, {
        children: ["\uD83D\uDD4C Next ", (_PRAYER_LABELS$find2 = PRAYER_LABELS.find(p => p.key === next[nearest].key)) === null || _PRAYER_LABELS$find2 === void 0 ? void 0 : _PRAYER_LABELS$find2.en, " in ", cities[nearest].nameEn, " in ", durLabel(next[nearest].inMinutes, false), " \xB7 Tap to open Sky of Love \uD83D\uDC97"]
      })
    })]
  });
}
export function SkyLove({
  language,
  profile
}) {
  const fa = language === 'fa';
  const tr = (a, b) => fa ? a : b;
  const [cities, setCities] = ViewState.state(() => load('us-sky-cities', DEFAULT_CITIES));
  const [methods, setMethods] = ViewState.state(() => load('us-sky-methods', ['tehran', 'isna']));
  const [showPrayer, setShowPrayer] = ViewState.state(() => load('us-sky-show-prayer-' + profile, true));
  const [remindPrayer, setRemindPrayer] = ViewState.state(() => load('us-sky-remind-prayer-' + profile, false));
  const [now, setNow] = ViewState.state(() => new Date());
  const [searchFor, setSearchFor] = ViewState.state(null);
  const [query, setQuery] = ViewState.state('');
  const [results, setResults] = ViewState.state([]);
  const [searchError, setSearchError] = ViewState.state('');
  const [searching, setSearching] = ViewState.state(false);
  const [searched, setSearched] = ViewState.state(false);
  const [cityMsg, setCityMsg] = ViewState.state('');
  const searchRef = ViewState.ref(null);
  const searchInputRef = ViewState.ref(null);
  const [heading, setHeading] = ViewState.state(null);
  const [compassMsg, setCompassMsg] = ViewState.state('');
  const [skyTab, setSkyTab] = ViewState.state(() => {
    const saved = load('us-sky-tab', 'weather');
    if (saved === 'moon') return 'sun'; // moon card moved to طلوع و غروب ما (1.0.353.0)
    return ['clock', 'weather', 'prayer', 'map', 'sun', 'seasons'].includes(saved) ? saved : 'weather';
  });
  const notifiedRef = ViewState.ref('');
  ViewState.watch(() => {
    const t = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(t);
  }, []);
  ViewState.watch(() => {
    skySession.setItem('us-sky-cities', JSON.stringify(cities));
  }, [cities]);
  ViewState.watch(() => {
    skySession.setItem('us-sky-tab', JSON.stringify(skyTab));
  }, [skyTab]);
  ViewState.watch(() => {
    skySession.setItem('us-sky-methods', JSON.stringify(methods));
  }, [methods]);
  ViewState.watch(() => {
    skySession.setItem('us-sky-show-prayer-' + profile, JSON.stringify(showPrayer));
  }, [showPrayer, profile]);
  ViewState.watch(() => {
    skySession.setItem('us-sky-remind-prayer-' + profile, JSON.stringify(remindPrayer));
  }, [remindPrayer, profile]);
  const w0 = useWeather(cities[0]);
  const w1 = useWeather(cities[1]);
  const weathers = [w0, w1];
  const times = cities.map((city, i) => prayerTimes(city, methods[i], now));
  const myIndex = profile === 'Kimia' ? 0 : 1;
  const otherIndex = 1 - myIndex;
  const bearing = bearingDeg(cities[myIndex], cities[otherIndex]);
  const distance = haversineKm(cities[0], cities[1]);
  const diffH = Math.abs(tzOffsetMinutes(cities[0].tz, now) - tzOffsetMinutes(cities[1].tz, now)) / 60;

  // Optional in-app prayer reminder: only while the app is open (honest label).
  ViewState.watch(() => {
    if (!remindPrayer || !showPrayer) return;
    const mine = nextPrayer(times[myIndex], minutesOfDayIn(cities[myIndex].tz, now));
    const key = cities[myIndex].id + mine.key + cityDateKey(cities[myIndex].tz, now);
    if (mine.inMinutes <= 1 && notifiedRef.current !== key) {
      notifiedRef.current = key;
      const label = PRAYER_LABELS.find(p => p.key === mine.key);
      const body = fa ? 'وقت ' + (label === null || label === void 0 ? void 0 : label.fa) + 'ه؛ دعامون برای همدیگه یادمون نره 🤲💗' : 'It is time for ' + (label === null || label === void 0 ? void 0 : label.en) + ' 🤲💗';
      if ('Notification' in window && Notification.permission === 'granted') new Notification(tr('آسمان عشق', 'Sky of Love'), {
        body
      });else window.alert(body);
    }
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  const enableCompass = async () => {
    try {
      const DOE = window.DeviceOrientationEvent;
      if (DOE && typeof DOE.requestPermission === 'function') {
        const res = await DOE.requestPermission();
        if (res !== 'granted') {
          setCompassMsg(tr('اجازه‌ی قطب‌نما داده نشد؛ جهت ثابت رو می‌بینی.', 'Compass permission was not granted; showing the fixed direction.'));
          return;
        }
      }
      const handler = e => {
        const anyE = e;
        const h = typeof anyE.webkitCompassHeading === 'number' ? anyE.webkitCompassHeading : e.alpha != null ? 360 - e.alpha : null;
        if (h != null) setHeading(h);
      };
      window.addEventListener('deviceorientation', handler);
      setCompassMsg(tr('قطب‌نما زنده شد؛ گوشی رو بچرخون تا عقربه‌ی قلبی سمت عشقت رو نشون بده 🧭💗', 'Compass is live; turn your phone and the heart needle points to your love 🧭💗'));
    } catch {
      setCompassMsg(tr('قطب‌نمای گوشی در دسترس نیست؛ جهت ثابت رو می‌بینی.', 'Device compass is unavailable; showing the fixed direction.'));
    }
  };
  const doSearch = async () => {
    if (query.trim().length < 2) {
      setSearchError(tr('نام شهر رو کامل‌تر بنویس؛ مثلاً تهران یا Toronto.', 'Type more of the city name, e.g. Tehran.'));
      setSearched(false);
      return;
    }
    setSearchError('');
    setSearching(true);
    setSearched(false);
    try {
      setResults(await searchCities(query.trim()));
      setSearched(true);
    } catch {
      setResults([]);
      setSearchError(tr('جست‌وجوی شهر انجام نشد؛ اینترنت رو بررسی کن و دوباره تلاش کن. شهر قبلی‌ات سر جاش مونده.', 'City search failed; check your connection and try again. Your previous city is unchanged.'));
    } finally {
      setSearching(false);
    }
  };
  const openCitySearch = i => {
    setSearchFor(i);
    setResults([]);
    setQuery('');
    setSearchError('');
    setSearched(false);
    setCityMsg('');
    window.setTimeout(() => {
      var _searchRef$current, _searchInputRef$curre;
      (_searchRef$current = searchRef.current) === null || _searchRef$current === void 0 || _searchRef$current.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
      (_searchInputRef$curre = searchInputRef.current) === null || _searchInputRef$curre === void 0 || _searchInputRef$curre.focus();
    }, 60);
  };
  useWeatherArt(cities.map((city, i) => artKeyOf(weathers[i].weather, dayPhase(times[i], minutesOfDayIn(city.tz, now)))));
  const clock = tz => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: tz
  }).format(now);
  const project = city => {
    const pt = mapProject(city.lat, city.lon);
    return {
      x: pt.x / 360 * 100,
      y: pt.y / 145 * 100
    };
  };
  // Pins keep a safe margin inside the frame: the heart is centred on the
  // city point and clamped away from every edge, and its label flips above
  // the heart near the bottom, so neither heart nor label is ever clipped.
  const clampPin = pt => ({
    x: Math.min(89, Math.max(11, pt.x)),
    y: Math.min(80, Math.max(18, pt.y))
  });
  const p0 = clampPin(project(cities[0]));
  const p1 = clampPin(project(cities[1]));
  const dualDate = d => {
    const persian = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(d);
    const greg = new Intl.DateTimeFormat(fa ? 'fa-IR-u-ca-gregory' : 'en-CA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(d);
    return persian + ' · ' + greg;
  };
  const moon = moonPhase(now);
  return Dom.element("section", {
    className: "sky-love",
    "aria-label": tr('آسمان عشق', 'Sky of Love'),
    children: [Dom.element(SectionArt, {
      kind: "sky"
    }), Dom.element("div", {
      className: "sky-head",
      children: [Dom.element("h3", {
        children: ["\u2600\uFE0F ", tr('آسمان عشق', 'Sky of Love'), " \uD83C\uDF19"]
      }), Dom.element("p", {
        children: tr('یک آسمان بالای سر هر دومونه؛ ساعت، هوا، طلوع و غروب و اوقات شرعی هر دو نفر، کنار هم 💗', 'One sky above us both: time, weather, sunrise, sunset and prayer times for both of us 💗')
      })]
    }), Dom.element("nav", {
      className: "sky-tabs",
      role: "tablist",
      "aria-label": tr('بخش‌های آسمان عشق', 'Sky of Love sections'),
      children: [['clock', '🕐', tr('ساعت ما', 'Our clock')], ['weather', '☀️', tr('ساعت و هوا', 'Time & weather')], ['prayer', '🕌', tr('اوقات شرعی', 'Prayer times')], ['map', '🧭', tr('نقشه و قطب‌نما', 'Map & compass')], ['sun', '🌅', tr('طلوع و غروب ما', 'Our sunrise & sunset')], ['seasons', '🍂', tr('فصل‌های ما', 'Our seasons')]].map(([id, icon, label]) => Dom.element("button", {
        type: "button",
        role: "tab",
        "aria-selected": skyTab === id,
        className: 'sky-tab sky-tab-' + id + (skyTab === id ? ' is-active' : ''),
        onClick: () => setSkyTab(id),
        children: [Dom.element("span", {
          "aria-hidden": "true",
          children: icon
        }), " ", label]
      }, id))
    }), skyTab === 'clock' && Dom.element(TimeConvertCard, {
      language: language
    }), skyTab === 'weather' && Dom.element(Dom.group, {
      children: [searchFor !== null && Dom.element("div", {
        className: "sky-search",
        ref: searchRef,
        role: "dialog",
        "aria-label": tr('انتخاب شهر', 'Choose a city'),
        children: [Dom.element("h4", {
          children: tr('شهر تازه رو جست‌وجو کن', 'Search for a city')
        }), Dom.element("div", {
          className: "sky-search-row",
          children: [Dom.element("input", {
            ref: searchInputRef,
            value: query,
            onChange: e => setQuery(e.target.value),
            placeholder: tr('نام شهر…', 'City name…'),
            onKeyDown: e => {
              if (e.key === 'Enter') void doSearch();
            }
          }), Dom.element("button", {
            type: "button",
            className: "primary-button",
            onClick: () => void doSearch(),
            disabled: searching,
            children: searching ? tr('در حال جست‌وجو…', 'Searching…') : tr('جست‌وجو', 'Search')
          }), Dom.element("button", {
            type: "button",
            className: "soft-button",
            onClick: () => setSearchFor(null),
            children: tr('لغو', 'Cancel')
          })]
        }), searchError && Dom.element("p", {
          className: "sky-stale",
          role: "alert",
          children: searchError
        }), searched && !results.length && !searchError && Dom.element("p", {
          className: "sky-stale",
          role: "status",
          children: tr('شهری با این نام پیدا نشد؛ املای فارسی یا انگلیسی‌اش رو امتحان کن. شهر قبلی‌ات سر جاش مونده.', 'No city found with that name; try the Persian or English spelling. Your previous city is unchanged.')
        }), Dom.element("div", {
          className: "sky-search-results",
          children: results.map(r => Dom.element("button", {
            type: "button",
            onClick: () => {
              setCities(old => {
                const nextC = [...old];
                nextC[searchFor] = r;
                return nextC;
              });
              setSearchFor(null);
              setCityMsg(tr('شهر تازه ثبت شد: ', 'New city saved: ') + (fa ? r.nameFa : r.nameEn) + ' 💗');
            },
            children: ["\uD83D\uDCCD ", r.nameFa, " ", Dom.element("small", {
              children: r.tz
            })]
          }, r.id))
        }), Dom.element("p", {
          className: "sky-note",
          children: tr('فقط مرکز تقریبی شهر انتخابی ذخیره می‌شه؛ لوکیشن دقیق هیچ‌وقت وارد اپ نمی‌شه.', 'Only the approximate city centre is saved; exact location never enters the app.')
        })]
      }), cityMsg && Dom.element("p", {
        className: "sky-city-msg",
        role: "status",
        children: cityMsg
      }), Dom.element("div", {
        className: "sky-cities",
        children: cities.map((city, i) => {
          const w = weathers[i];
          const t = times[i];
          const arc = sunArc(t, minutesOfDayIn(city.tz, now));
          const phase = dayPhase(t, minutesOfDayIn(city.tz, now));
          return Dom.element("article", {
            className: 'sky-city sky-phase-' + phase + artClass(w.weather, phase) + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin') + (arc.isDay ? ' is-day' : ' is-night'),
            children: [Dom.element("header", {
              children: [Dom.element("span", {
                children: [i === 0 ? '🩷' : '🩵', " ", fa ? city.nameFa : city.nameEn, " ", Dom.element("span", {
                  "aria-hidden": "true",
                  children: [DAY_PHASE_ICON[dayPhase(t, minutesOfDayIn(city.tz, now))], dayPhase(t, minutesOfDayIn(city.tz, now)) === 'night' ? '⭐' : '']
                })]
              }), Dom.element("button", {
                type: "button",
                className: "sky-change-city",
                onClick: () => openCitySearch(i),
                children: tr('تغییر شهر', 'Change city')
              })]
            }), w.weather ? Dom.element(Dom.group, {
              children: [Dom.element("div", {
                className: "sky-weather-now",
                children: [Dom.element("span", {
                  className: "sky-weather-icon",
                  "aria-hidden": "true",
                  children: weatherLabel(w.weather.code, fa).icon
                }), Dom.element("b", {
                  children: [faNum(w.weather.temp, fa), "\xB0"]
                }), Dom.element("span", {
                  children: [weatherLabel(w.weather.code, fa).label, Dom.element("small", {
                    children: [tr('حس واقعی', 'Feels like'), " ", faNum(w.weather.feels, fa), "\xB0 \xB7 ", tr('کمینه', 'Low'), " ", faNum(w.weather.todayMin, fa), "\xB0 \xB7 ", tr('بیشینه', 'High'), " ", faNum(w.weather.todayMax, fa), "\xB0"]
                  })]
                })]
              }), w.stale && Dom.element("p", {
                className: "sky-stale",
                children: tr('اینترنت قطع است؛ آخرین هوای ذخیره‌شده رو می‌بینی.', 'You are offline; showing the last saved weather.')
              }), Dom.element("div", {
                className: "sky-hourly",
                "aria-label": tr('پیش‌بینی ساعت‌های آینده', 'Hourly forecast'),
                children: w.weather.hourly.map(h => Dom.element("span", {
                  children: [Dom.element("small", {
                    children: faNum(h.time.slice(11, 16), fa)
                  }), Dom.element("i", {
                    "aria-hidden": "true",
                    children: weatherLabel(h.code, fa).icon
                  }), Dom.element("b", {
                    children: [faNum(h.temp, fa), "\xB0"]
                  })]
                }, h.time))
              }), Dom.element("div", {
                className: "sky-daily",
                "aria-label": tr('پیش‌بینی روزهای آینده', 'Daily forecast'),
                children: w.weather.daily.slice(1).map(d => Dom.element("span", {
                  children: [Dom.element("small", {
                    children: new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
                      weekday: 'short',
                      timeZone: city.tz
                    }).format(new Date(d.date + 'T12:00:00Z'))
                  }), Dom.element("i", {
                    "aria-hidden": "true",
                    children: weatherLabel(d.code, fa).icon
                  }), Dom.element("b", {
                    children: [faNum(d.min, fa), "\xB0 / ", faNum(d.max, fa), "\xB0"]
                  })]
                }, d.date))
              })]
            }) : Dom.element("p", {
              className: "sky-stale",
              children: w.error ? tr('هوای این شهر الان گرفته نشد؛ اینترنت رو بررسی کن و دوباره وارد بخش شو.', 'Weather could not be loaded; check your connection and reopen this section.') : tr('در حال گرفتن هوای شهر…', 'Loading weather…')
            })]
          }, city.id + i);
        })
      })]
    }), skyTab === 'prayer' && Dom.element(Dom.group, {
      children: [Dom.element("div", {
        className: "sky-cities sky-prayer-cities",
        children: cities.map((city, i) => {
          var _PRAYER_LABELS$find3, _PRAYER_LABELS$find4;
          const t = times[i];
          const next = nextPrayer(t, minutesOfDayIn(city.tz, now));
          return Dom.element("article", {
            className: 'sky-city sky-prayer-city ' + (i === 0 ? 'is-kimia' : 'is-ramin'),
            children: [Dom.element("header", {
              children: [Dom.element("span", {
                children: [i === 0 ? '🩷' : '🩵', " ", fa ? city.nameFa : city.nameEn]
              }), Dom.element("span", {
                children: clock(city.tz)
              })]
            }), showPrayer ? Dom.element("div", {
              className: "sky-prayer",
              children: [Dom.element("h4", {
                children: ["\uD83D\uDD4C ", tr('اوقات شرعی', 'Prayer times'), " ", fa ? city.nameFa : city.nameEn]
              }), Dom.element("ul", {
                children: PRAYER_LABELS.map(p => Dom.element("li", {
                  className: next.key === p.key ? 'is-next' : '',
                  children: [Dom.element("span", {
                    children: [fa ? p.fa : p.en, next.key === p.key ? ' · ' + tr('بعدی', 'next') : '']
                  }), Dom.element("b", {
                    children: faNum(fmtClock(t[p.key]), fa)
                  })]
                }, p.key))
              }), Dom.element("p", {
                className: "sky-prayer-next",
                children: [tr('وقت بعدی: ', 'Next: '), fa ? (_PRAYER_LABELS$find3 = PRAYER_LABELS.find(p => p.key === next.key)) === null || _PRAYER_LABELS$find3 === void 0 ? void 0 : _PRAYER_LABELS$find3.fa : (_PRAYER_LABELS$find4 = PRAYER_LABELS.find(p => p.key === next.key)) === null || _PRAYER_LABELS$find4 === void 0 ? void 0 : _PRAYER_LABELS$find4.en, ' · ', faNum(fmtClock(next.at), fa), next.tomorrow ? tr(' (فردا)', ' (tomorrow)') : '', " \xB7 ", tr('تا ', 'in '), durLabel(next.inMinutes, fa), tr(' دیگه 🤲', ' 🤲')]
              }), Dom.element("label", {
                className: "sky-method",
                children: [tr('روش محاسبه', 'Calculation method'), Dom.element("select", {
                  value: methods[i],
                  onChange: e => setMethods(old => {
                    const nextM = [...old];
                    nextM[i] = e.target.value;
                    return nextM;
                  }),
                  children: PRAYER_METHODS.map(m => Dom.element("option", {
                    value: m.id,
                    children: fa ? m.fa : m.en
                  }, m.id))
                })]
              })]
            }) : Dom.element("p", {
              className: "sky-note",
              children: tr('نمایش اوقات شرعی برای تو خاموش است؛ از تنظیمات پایین روشنش کن.', 'Prayer times are hidden for you; turn them on in the settings below.')
            })]
          }, city.id + i);
        })
      }), Dom.element("article", {
        className: "sky-prefs-card",
        children: [Dom.element("h4", {
          children: ["\u2699\uFE0F ", tr('تنظیمات آسمان عشق', 'Sky of Love settings')]
        }), Dom.element("label", {
          children: [Dom.element("input", {
            type: "checkbox",
            checked: showPrayer,
            onChange: e => setShowPrayer(e.target.checked)
          }), " ", tr('نمایش اوقات شرعی برای من', 'Show prayer times for me')]
        }), Dom.element("label", {
          children: [Dom.element("input", {
            type: "checkbox",
            checked: remindPrayer,
            onChange: e => {
              setRemindPrayer(e.target.checked);
              if (e.target.checked && 'Notification' in window && Notification.permission === 'default') void Notification.requestPermission();
            }
          }), " ", tr('یادآوری اذان وقتی اپ باز است', 'Prayer reminder while the app is open')]
        }), Dom.element("p", {
          className: "sky-note",
          children: tr('یادآوری فقط وقتی اپ باز است کار می‌کند؛ با اپ کاملاً بسته اعلان اذان ارسال نمی‌شود. اوقات شرعی روی خود گوشی و با مرکز تقریبی شهر حساب می‌شود و هوا از Open-Meteo می‌آید.', 'The reminder works only while the app is open; no prayer alert is sent when the app is fully closed. Prayer times are calculated on this phone from the approximate city centre, and weather comes from Open-Meteo.')
        })]
      })]
    }), skyTab === 'map' && Dom.element(Dom.group, {
      children: [Dom.element("article", {
        className: "sky-compass-card",
        children: [Dom.element("h4", {
          children: ["\uD83E\uDDED ", tr('قطب‌نمای دلتنگی', 'Compass of longing')]
        }), Dom.element("div", {
          className: "sky-compass",
          role: "img",
          "aria-label": tr('قطب‌نمای واقعی با درجه‌بندی و عقربه‌ی قلبی به سمت عشق تو', 'Real compass with degree markings and a heart needle pointing to your love'),
          children: Dom.element("svg", {
            className: "sky-compass-svg",
            viewBox: "0 0 220 220",
            "aria-hidden": "true",
            children: [Dom.element("defs", {
              children: [Dom.element("radialGradient", {
                id: "skyCompassFace",
                cx: "50%",
                cy: "42%",
                r: "65%",
                children: [Dom.element("stop", {
                  offset: "0%",
                  stopColor: "#ffffff"
                }), Dom.element("stop", {
                  offset: "55%",
                  stopColor: "#ffe4f1"
                }), Dom.element("stop", {
                  offset: "100%",
                  stopColor: "#d9f1ff"
                })]
              }), Dom.element("linearGradient", {
                id: "skyNeedlePink",
                x1: "0",
                y1: "1",
                x2: "0",
                y2: "0",
                children: [Dom.element("stop", {
                  offset: "0%",
                  stopColor: "#f472b6"
                }), Dom.element("stop", {
                  offset: "100%",
                  stopColor: "#db2777"
                })]
              }), Dom.element("linearGradient", {
                id: "skyNeedleBlue",
                x1: "0",
                y1: "0",
                x2: "0",
                y2: "1",
                children: [Dom.element("stop", {
                  offset: "0%",
                  stopColor: "#38bdf8"
                }), Dom.element("stop", {
                  offset: "100%",
                  stopColor: "#0284c7"
                })]
              })]
            }), Dom.element("circle", {
              cx: "110",
              cy: "110",
              r: "106",
              fill: "url(#skyCompassFace)",
              stroke: "#d8a94e",
              strokeWidth: "3"
            }), Dom.element("circle", {
              cx: "110",
              cy: "110",
              r: "98",
              fill: "none",
              stroke: "rgba(216,169,78,.55)",
              strokeWidth: "1.4"
            }), Dom.element("circle", {
              cx: "110",
              cy: "110",
              r: "76",
              fill: "none",
              stroke: "rgba(216,169,78,.4)",
              strokeWidth: "1",
              strokeDasharray: "2 4"
            }), Array.from({
              length: 72
            }, (_, i) => i * 5).map(deg => {
              const major = deg % 30 === 0;
              const mid = deg % 15 === 0;
              const r1 = major ? 84 : mid ? 89 : 93;
              const r2 = 98;
              const a = (deg - 90) * Math.PI / 180;
              return Dom.element("line", {
                x1: 110 + r1 * Math.cos(a),
                y1: 110 + r1 * Math.sin(a),
                x2: 110 + r2 * Math.cos(a),
                y2: 110 + r2 * Math.sin(a),
                stroke: major ? '#b45309' : 'rgba(180,83,9,.55)',
                strokeWidth: major ? 2.4 : mid ? 1.6 : 1,
                strokeLinecap: "round"
              }, deg);
            }), Dom.element("g", {
              className: "sky-compass-rose",
              "aria-hidden": "true",
              children: [0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => Dom.element("path", {
                transform: `rotate(${deg} 110 110)`,
                d: i % 2 === 0 ? 'M110 42 L118 104 L110 96 L102 104 Z' : 'M110 58 L116 104 L110 97 L104 104 Z',
                fill: i % 2 === 0 ? 'rgba(216,169,78,.26)' : 'rgba(244,114,182,.16)',
                stroke: "rgba(180,83,9,.45)",
                strokeWidth: ".8"
              }, deg))
            }), Dom.element("g", {
              className: "sky-compass-needle-group",
              style: {
                transform: `rotate(${heading != null ? bearing - heading : bearing}deg)`,
                transformOrigin: '110px 110px'
              },
              children: [Dom.element("path", {
                d: "M110 30 L122 110 L110 100 L98 110 Z",
                fill: "url(#skyNeedlePink)",
                stroke: "#9d174d",
                strokeWidth: "1.4",
                strokeLinejoin: "round"
              }), Dom.element("path", {
                d: "M110 190 L120 110 L110 120 L100 110 Z",
                fill: "url(#skyNeedleBlue)",
                stroke: "#075985",
                strokeWidth: "1.4",
                strokeLinejoin: "round"
              }), Dom.element("text", {
                x: "110",
                y: "17",
                textAnchor: "middle",
                className: "sky-compass-heart",
                children: "\uD83D\uDC97"
              })]
            }), [['N', 110, 44], ['E', 176, 110], ['S', 110, 176], ['W', 44, 110]].map(([letter, x, y]) => Dom.element("g", {
              className: "sky-compass-cardinal-badge",
              children: [Dom.element("circle", {
                cx: x,
                cy: y,
                r: "14"
              }), Dom.element("text", {
                x: x,
                y: y,
                textAnchor: "middle",
                dominantBaseline: "central",
                className: "sky-compass-cardinal",
                children: letter
              })]
            }, letter)), Dom.element("circle", {
              cx: "110",
              cy: "110",
              r: "11",
              fill: "#f6c453",
              stroke: "#b45309",
              strokeWidth: "2"
            }), Dom.element("circle", {
              cx: "110",
              cy: "110",
              r: "4",
              fill: "#fff7e8",
              stroke: "#b45309",
              strokeWidth: "1.2"
            })]
          })
        }), Dom.element("p", {
          children: [profile === 'Kimia' ? tr(((globalThis.Couple?.man??'مرد')+" از اینجا به سمت "), ((globalThis.Couple?.man??'Man')+" is to the ")) + compassLabel(bearing, fa) + tr(' دلت نشسته 🩵', ' from here 🩵') : tr(((globalThis.Couple?.woman??'زن')+" از اینجا به سمت "), ((globalThis.Couple?.woman??'Woman')+" is to the ")) + compassLabel(bearing, fa) + tr(' دلت نشسته 🩷', ' from here 🩷'), ' · ', faNum(Math.round(bearing), fa), "\xB0"]
        }), Dom.element("p", {
          className: "sky-compass-guide",
          children: profile === 'Kimia' ? tr(("عقربه جهت جغرافیایی شهر "+(globalThis.Couple?.man??'مرد')+" را نشان می‌دهد؛ در حالت زنده گوشی را صاف نگه دار و بچرخ تا قلب و عقربه بالای صفحه بیایند، آن‌وقت رو به سمت او ایستاده‌ای 🩵"), ("The needle points toward "+(globalThis.Couple?.man??'Man')+"’s city; in live mode hold the phone flat and turn until the heart and needle reach the top — then you are facing him 🩵")) : tr(("عقربه جهت جغرافیایی شهر "+(globalThis.Couple?.woman??'زن')+" را نشان می‌دهد؛ در حالت زنده گوشی را صاف نگه دار و بچرخ تا قلب و عقربه بالای صفحه بیایند، آن‌وقت رو به سمت او ایستاده‌ای 🩷"), ("The needle points toward "+(globalThis.Couple?.woman??'Woman')+"’s city; in live mode hold the phone flat and turn until the heart and needle reach the top — then you are facing her 🩷"))
        }), Dom.element("button", {
          type: "button",
          className: "soft-button",
          onClick: () => void enableCompass(),
          children: tr('زنده‌کردن قطب‌نما با چرخش گوشی', 'Make the compass live with phone rotation')
        }), compassMsg && Dom.element("p", {
          className: "sky-note",
          role: "status",
          children: compassMsg
        })]
      }), Dom.element("article", {
        className: "sky-map-card",
        children: [Dom.element("h4", {
          children: ["\uD83D\uDC97 ", tr('نقشه‌ی دو قلب', 'Map of two hearts')]
        }), Dom.element("div", {
          className: "sky-map",
          role: "img",
          "aria-label": tr('نقشه‌ی جهان با قلب صورتی و آبی و خط نورانی بین آن‌ها', 'World map with pink and blue hearts joined by a glowing line'),
          children: [Dom.element("svg", {
            viewBox: "0 0 360 145",
            preserveAspectRatio: "none",
            "aria-hidden": "true",
            children: [Dom.element("defs", {
              children: Dom.element("linearGradient", {
                id: "skyOcean",
                x1: "0",
                y1: "0",
                x2: "0",
                y2: "1",
                children: [Dom.element("stop", {
                  offset: "0%",
                  stopColor: "#bae6fd"
                }), Dom.element("stop", {
                  offset: "100%",
                  stopColor: "#e0f2fe"
                })]
              })
            }), Dom.element("rect", {
              width: "360",
              height: "145",
              fill: "url(#skyOcean)"
            }), Dom.element("path", {
              d: WORLD_LAND_PATH,
              fill: "#c9f2d6",
              stroke: "rgba(90,140,115,.6)",
              strokeWidth: ".5",
              strokeLinejoin: "round"
            }), Dom.element("path", {
              d: CANADA_PATH,
              fill: "#38bdf8",
              fillOpacity: ".85",
              stroke: "#0369a1",
              strokeWidth: "1.1",
              strokeLinejoin: "round"
            }), Dom.element("path", {
              d: IRAN_PATH,
              fill: "#f472b6",
              fillOpacity: ".9",
              stroke: "#be185d",
              strokeWidth: "1.1",
              strokeLinejoin: "round"
            }), Dom.element("path", {
              d: greatCirclePath(cities[0], cities[1]),
              fill: "none",
              stroke: "rgba(255,255,255,.85)",
              strokeWidth: "3.4",
              strokeDasharray: "3.2 2.6",
              strokeLinecap: "round"
            }), Dom.element("path", {
              d: greatCirclePath(cities[0], cities[1]),
              fill: "none",
              stroke: "#f59e0b",
              strokeWidth: "1.9",
              strokeDasharray: "3.2 2.6",
              strokeLinecap: "round"
            })]
          }), Dom.element("span", {
            className: 'sky-pin is-kimia' + (p0.y > 72 ? ' label-above' : ''),
            style: {
              left: p0.x + '%',
              top: p0.y + '%'
            },
            children: [Dom.element("span", {
              className: "sky-pin-heart",
              "aria-hidden": "true",
              children: "\uD83E\uDE77"
            }), Dom.element("small", {
              children: fa ? cities[0].nameFa : cities[0].nameEn
            })]
          }), Dom.element("span", {
            className: 'sky-pin is-ramin' + (p1.y > 72 ? ' label-above' : ''),
            style: {
              left: p1.x + '%',
              top: p1.y + '%'
            },
            children: [Dom.element("span", {
              className: "sky-pin-heart",
              "aria-hidden": "true",
              children: "\uD83E\uDE75"
            }), Dom.element("small", {
              children: fa ? cities[1].nameFa : cities[1].nameEn
            })]
          })]
        }), Dom.element("p", {
          className: "sky-distance-line",
          children: [Dom.element("span", {
            children: [tr('فاصله‌ی تقریبی', 'Approximate distance'), " ", Dom.element("b", {
              children: [faNum(Math.round(distance).toLocaleString(fa ? 'fa-IR' : 'en-CA'), fa), " ", tr('کیلومتر', 'km')]
            })]
          }), Dom.element("span", {
            "aria-hidden": "true",
            children: "\xB7"
          }), Dom.element("span", {
            children: [tr('اختلاف ساعت', 'Time difference'), " ", Dom.element("b", {
              children: [faNum(diffH, fa), " ", tr('ساعت', 'hours')]
            })]
          })]
        }), Dom.element("p", {
          className: "sky-love-line",
          children: tr('این همه راه، ولی دلمون به هم نزدیکه 💗', 'All this distance, yet our hearts are close 💗')
        })]
      })]
    }), skyTab === 'sun' && Dom.element(Dom.group, {
      children: [Dom.element("div", {
        className: "sky-cities",
        children: cities.map((city, i) => {
          const t = times[i];
          const arc = sunArc(t, minutesOfDayIn(city.tz, now));
          const phase = dayPhase(t, minutesOfDayIn(city.tz, now));
          const w = weathers[i];
          return Dom.element("article", {
            className: 'sky-city sky-phase-' + phase + artClass(w.weather, phase) + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin') + (arc.isDay ? ' is-day' : ' is-night'),
            children: [Dom.element("header", {
              children: [Dom.element("span", {
                children: [i === 0 ? '🩷' : '🩵', " ", fa ? city.nameFa : city.nameEn, " ", Dom.element("span", {
                  "aria-hidden": "true",
                  children: DAY_PHASE_ICON[dayPhase(t, minutesOfDayIn(city.tz, now))]
                })]
              }), Dom.element("span", {
                children: clock(city.tz)
              })]
            }), Dom.element("h4", {
              className: "sky-sun-title",
              children: ["\uD83C\uDF05 ", tr('طلوع و غروب', 'Sunrise & sunset'), " ", fa ? city.nameFa : city.nameEn]
            }), Dom.element("div", {
              className: "sky-arc",
              "aria-label": tr('قوس خورشید و ماه', 'Sun and moon arc'),
              children: [Dom.element("svg", {
                viewBox: "0 0 200 118",
                role: "img",
                "aria-hidden": "true",
                children: [Dom.element("defs", {
                  children: [Dom.element("radialGradient", {
                    id: 'sky-sun-halo-' + i,
                    cx: "50%",
                    cy: "50%",
                    r: "50%",
                    children: [Dom.element("stop", {
                      offset: "0%",
                      stopColor: "#fff3bf",
                      stopOpacity: ".95"
                    }), Dom.element("stop", {
                      offset: "45%",
                      stopColor: "#ffd76e",
                      stopOpacity: ".55"
                    }), Dom.element("stop", {
                      offset: "100%",
                      stopColor: "#ffb347",
                      stopOpacity: "0"
                    })]
                  }), Dom.element("radialGradient", {
                    id: 'sky-sun-core-' + i,
                    cx: "38%",
                    cy: "34%",
                    r: "75%",
                    children: [Dom.element("stop", {
                      offset: "0%",
                      stopColor: "#fff8d6"
                    }), Dom.element("stop", {
                      offset: "45%",
                      stopColor: "#ffd76e"
                    }), Dom.element("stop", {
                      offset: "100%",
                      stopColor: "#ff9f43"
                    })]
                  }), Dom.element("radialGradient", {
                    id: 'sky-moon-halo-' + i,
                    cx: "50%",
                    cy: "50%",
                    r: "50%",
                    children: [Dom.element("stop", {
                      offset: "0%",
                      stopColor: "#fff8ec",
                      stopOpacity: ".9"
                    }), Dom.element("stop", {
                      offset: "48%",
                      stopColor: "#d9c8ff",
                      stopOpacity: ".45"
                    }), Dom.element("stop", {
                      offset: "100%",
                      stopColor: "#b197fc",
                      stopOpacity: "0"
                    })]
                  }), Dom.element("linearGradient", {
                    id: 'sky-moon-core-' + i,
                    x1: "0%",
                    y1: "0%",
                    x2: "100%",
                    y2: "100%",
                    children: [Dom.element("stop", {
                      offset: "0%",
                      stopColor: "#fffdf4"
                    }), Dom.element("stop", {
                      offset: "55%",
                      stopColor: "#f3e8ff"
                    }), Dom.element("stop", {
                      offset: "100%",
                      stopColor: "#c5a3ff"
                    })]
                  })]
                }), Dom.element("path", {
                  d: "M26 92 A 74 60 0 0 1 174 92",
                  fill: "none",
                  stroke: "rgba(216,169,78,.8)",
                  strokeWidth: "2.6",
                  strokeDasharray: "3 6",
                  strokeLinecap: "round"
                }), Dom.element("line", {
                  x1: "14",
                  y1: "92",
                  x2: "186",
                  y2: "92",
                  stroke: "rgba(216,169,78,.85)",
                  strokeWidth: "2.2",
                  strokeLinecap: "round"
                }), (() => {
                  const a = Math.PI * (1 - arc.progress);
                  const x = 100 + 74 * Math.cos(a);
                  const y = 92 - 60 * Math.sin(a);
                  return arc.isDay ? Dom.element("g", {
                    className: "sky-watercolor-sun",
                    children: [Dom.element("circle", {
                      cx: x,
                      cy: y,
                      r: "20",
                      fill: `url(#sky-sun-halo-${i})`
                    }), [0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
                      const r = deg * Math.PI / 180;
                      return Dom.element("line", {
                        x1: x + 14.5 * Math.cos(r),
                        y1: y + 14.5 * Math.sin(r),
                        x2: x + 19 * Math.cos(r),
                        y2: y + 19 * Math.sin(r),
                        stroke: "#ffb347",
                        strokeOpacity: ".75",
                        strokeWidth: "2.4",
                        strokeLinecap: "round"
                      }, deg);
                    }), Dom.element("circle", {
                      cx: x,
                      cy: y,
                      r: "13",
                      fill: `url(#sky-sun-core-${i})`
                    }), Dom.element("circle", {
                      cx: x - 4,
                      cy: y - 5,
                      r: "4.5",
                      fill: "#fffbe8",
                      fillOpacity: ".75"
                    })]
                  }) : Dom.element("g", {
                    className: "sky-watercolor-moon",
                    children: [Dom.element("circle", {
                      cx: x,
                      cy: y,
                      r: "20",
                      fill: `url(#sky-moon-halo-${i})`
                    }), Dom.element("path", {
                      transform: `translate(${x} ${y}) scale(1.25)`,
                      d: "M6 -11 a13 13 0 1 0 7 22 a10.5 10.5 0 1 1 -7 -22 Z",
                      fill: `url(#sky-moon-core-${i})`
                    }), Dom.element("circle", {
                      cx: x + 11,
                      cy: y - 11,
                      r: "1.7",
                      fill: "#fff8ec"
                    }), Dom.element("circle", {
                      cx: x + 15,
                      cy: y + 3,
                      r: "1.3",
                      fill: "#ffe8a3"
                    }), Dom.element("circle", {
                      cx: x - 13,
                      cy: y + 10,
                      r: "1.2",
                      fill: "#e9e2ff"
                    }), Dom.element("path", {
                      d: `M${x + 8} ${y + 12} l1.4 3 3 1.4 -3 1.4 -1.4 3 -1.4 -3 -3 -1.4 3 -1.4 Z`,
                      fill: "#fff3bf",
                      fillOpacity: ".9"
                    })]
                  });
                })()]
              }), Dom.element("div", {
                className: "sky-arc-labels",
                children: [Dom.element("span", {
                  children: ["\uD83C\uDF05 ", tr('طلوع', 'Sunrise'), " ", faNum(fmtClock(t.sunrise), fa)]
                }), Dom.element("span", {
                  children: [tr('طول روز', 'Day length'), " ", durLabel(arc.dayLength, fa)]
                }), Dom.element("span", {
                  children: ["\uD83C\uDF07 ", tr('غروب', 'Sunset'), " ", faNum(fmtClock(t.sunset), fa)]
                })]
              }), Dom.element("p", {
                children: arc.nextEvent.kind === 'sunset' ? tr('غروب تا ', 'Sunset in ') + durLabel(arc.nextEvent.inMinutes, fa) + tr(' دیگه‌ست 🌇', ' 🌇') : tr('طلوع تا ', 'Sunrise in ') + durLabel(arc.nextEvent.inMinutes, fa) + tr(' دیگه‌ست 🌅', ' 🌅')
              })]
            })]
          }, city.id + i);
        })
      }), Dom.element("article", {
        className: "sky-moon-card",
        children: [Dom.element(Starfield, {}), Dom.element("h4", {
          children: ["\uD83C\uDF19 ", tr('ماه و ستاره‌های ما', 'Our moon & stars')]
        }), Dom.element("div", {
          className: "sky-moon-visual",
          role: "img",
          "aria-label": tr('شکل ماه امشب: ', 'Tonight’s moon: ') + (fa ? moon.nameFa : moon.nameEn),
          children: [Dom.element("svg", {
            viewBox: "0 0 120 120",
            "aria-hidden": "true",
            children: [Dom.element("defs", {
              children: [Dom.element("radialGradient", {
                id: "skyMoonFace",
                cx: "42%",
                cy: "40%",
                r: "70%",
                children: [Dom.element("stop", {
                  offset: "0%",
                  stopColor: "#fffbe8"
                }), Dom.element("stop", {
                  offset: "70%",
                  stopColor: "#fde9b8"
                }), Dom.element("stop", {
                  offset: "100%",
                  stopColor: "#f6c453"
                })]
              }), Dom.element("clipPath", {
                id: "skyMoonClip",
                children: Dom.element("circle", {
                  cx: "60",
                  cy: "60",
                  r: "44"
                })
              })]
            }), Dom.element("circle", {
              cx: "60",
              cy: "60",
              r: "44",
              fill: "#2b2d5c"
            }), Dom.element("g", {
              clipPath: "url(#skyMoonClip)",
              children: [Dom.element("circle", {
                cx: "60",
                cy: "60",
                r: "44",
                fill: "url(#skyMoonFace)"
              }), Dom.element("circle", {
                className: "sky-moon-shadow",
                cx: moon.phase01 < 0.5 ? 60 - 88 * moon.illumination : 60 + 88 * moon.illumination,
                cy: "60",
                r: "44",
                fill: "#2b2d5c"
              })]
            }), Dom.element("circle", {
              cx: "60",
              cy: "60",
              r: "44",
              fill: "none",
              stroke: "rgba(246,196,83,.8)",
              strokeWidth: "2"
            })]
          }), Dom.element("span", {
            className: "sky-moon-stars",
            "aria-hidden": "true",
            children: "\u2726 \u2727 \u2B50 \u2726 \u2727"
          })]
        }), Dom.element("p", {
          className: "sky-moon-phase",
          children: [Dom.element("b", {
            children: [moon.icon, " ", fa ? moon.nameFa : moon.nameEn]
          }), ' · ', tr('روشنایی ماه', 'Illumination'), " ", Dom.element("b", {
            children: [faNum(Math.round(moon.illumination * 100), fa), "\u066A"]
          }), ' · ', tr('سن ماه', 'Moon age'), " ", Dom.element("b", {
            children: [faNum(moon.ageDays.toFixed(1), fa), " ", tr('روز', 'days')]
          })]
        }), Dom.element("p", {
          children: [tr('ماه کامل بعدی', 'Next full moon'), ": ", Dom.element("b", {
            children: dualDate(moon.nextFull)
          }), Dom.element("br", {}), tr('ماه نو بعدی', 'Next new moon'), ": ", Dom.element("b", {
            children: dualDate(moon.nextNew)
          })]
        }), Dom.element("div", {
          className: "sky-moon-cities",
          children: cities.map((city, i) => {
            const mr = moonRiseSet(city, now);
            return Dom.element("div", {
              className: 'sky-moon-city ' + (i === 0 ? 'is-kimia' : 'is-ramin'),
              children: [Dom.element("b", {
                children: [i === 0 ? '🩷' : '🩵', " ", fa ? city.nameFa : city.nameEn]
              }), Dom.element("span", {
                children: mr.rise != null ? '🌙 ' + tr('طلوع ماه', 'Moonrise') + ' ' + faNum(fmtClock(mr.rise), fa) : tr('امروز در این شهر طلوع ماه نداریم', 'No moonrise today in this city')
              }), Dom.element("span", {
                children: mr.set != null ? '🌑 ' + tr('غروب ماه', 'Moonset') + ' ' + faNum(fmtClock(mr.set), fa) : tr('امروز در این شهر غروب ماه نداریم', 'No moonset today in this city')
              })]
            }, city.id + i);
          })
        }), Dom.element("p", {
          className: "sky-love-line",
          children: tr('هر جا که باشیم، امشب هر دو زیر همین ماهیم؛ ماه تو، ماه من 💗', 'Wherever we are, tonight we share the same moon 💗')
        }), Dom.element("p", {
          className: "sky-note",
          children: tr('فاز و طلوع و غروب ماه روی خود گوشی و با مرکز تقریبی شهر حساب می‌شود و ممکن است چند دقیقه با جدول‌های رسمی فرق داشته باشد.', 'Moon phase and moonrise/moonset are calculated on this phone from the approximate city centre and may differ by a few minutes from official tables.')
        })]
      })]
    }), skyTab === 'seasons' && Dom.element(Dom.group, {
      children: Dom.element("article", {
        className: "sky-seasons-card",
        children: [Dom.element("h4", {
          children: ["\uD83C\uDF42 ", tr('فصل‌های ما', 'Our seasons')]
        }), Dom.element("div", {
          className: "sky-season-cities",
          children: cities.map((city, i) => {
            const info = seasonInfo(city, now);
            const w = weathers[i];
            const cur = SEASON_LABELS[info.current];
            const nxt = SEASON_LABELS[info.next];
            return Dom.element("div", {
              className: 'sky-season-city sky-season-' + info.current + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin'),
              children: [Dom.element("b", {
                children: [i === 0 ? '🩷' : '🩵', " ", fa ? city.nameFa : city.nameEn]
              }), Dom.element("span", {
                className: "sky-season-now",
                children: [cur.icon, " ", tr('الان', 'Now'), ": ", fa ? cur.fa : cur.en, w.weather ? ' · ' + weatherLabel(w.weather.code, fa).icon + ' ' + faNum(w.weather.temp, fa) + '° ' + weatherLabel(w.weather.code, fa).label : '']
              }), Dom.element("span", {
                children: [tr('فصل بعدی', 'Next season'), ": ", nxt.icon, " ", fa ? nxt.fa : nxt.en, " \xB7 ", dualDate(info.nextStart), ' (', faNum(info.daysToNext, fa), " ", tr('روز دیگه', 'days to go'), ')']
              })]
            }, city.id + i);
          })
        }), Dom.element("h4", {
          className: "sky-season-days-title",
          children: ["\u2728 ", tr('روزهای خاص فصل‌های پیش رو', 'Upcoming seasonal days')]
        }), Dom.element("ul", {
          className: "sky-season-days",
          children: upcomingSeasonalDays(now).map(d => Dom.element("li", {
            children: [Dom.element("span", {
              children: [d.icon, " ", Dom.element("b", {
                children: fa ? d.fa : d.en
              })]
            }), Dom.element("span", {
              children: [dualDate(d.date), d.days === 0 ? ' · ' + tr('امروزه 💗', 'today 💗') : ' · ' + faNum(d.days, fa) + ' ' + tr('روز دیگه', 'days to go')]
            })]
          }, d.en + d.date.getTime()))
        }), Dom.element("p", {
          className: "sky-love-line",
          children: tr('فصل‌ها عوض می‌شن، ولی ما در همه‌ی فصل‌ها کنار همیم 💗', 'Seasons change, but we are together in every season 💗')
        })]
      })
    })]
  });
}
