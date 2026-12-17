
Kimia.define("tabs/fun/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
function useModel(props) {
  var _data$quizCustomQuest;
  const {
    language,
    tr,
    data,
    setData
  } = props;
  const [quizRole, setQuizRole] = (0, _react.useState)('Kimia');
  const [quizOption, setQuizOption] = (0, _react.useState)({});
  const [quizCompared, setQuizCompared] = (0, _react.useState)(false);
  const [funTab, setFunTab] = _react.useState(() => JSON.parse(session.getItem('jump') || '{}').kind === 'dispute' ? 'dispute' : 'quiz')
  _react.useLayoutEffect(() => {
    document.documentElement.dataset.sectionTheme = {quiz:'questions',dispute:'conflict',wheel:'games'}[funTab] || 'games'
  }, [funTab])
  const [quizPackId, setQuizPackId] = (0, _react.useState)('beginning');
  const [quizCustomText, setQuizCustomText] = (0, _react.useState)('');
  const [quizCustomOptions, setQuizCustomOptions] = (0, _react.useState)(['', '', '', '']);
  const [quizShowCreator, setQuizShowCreator] = (0, _react.useState)(false);
  const [quizEditing, setQuizEditing] = (0, _react.useState)(null);
  const [wheelCategory, setWheelCategory] = (0, _react.useState)('surprise');
  const [wheelSpinning, setWheelSpinning] = (0, _react.useState)(false);
  const [wheelRotation, setWheelRotation] = (0, _react.useState)(0);
  const [wheelResult, setWheelResult] = (0, _react.useState)('');
  const [wheelNewItem, setWheelNewItem] = (0, _react.useState)('');
  const [disputeTopic, setDisputeTopic] = (0, _react.useState)('');
  const [disputeKimia, setDisputeKimia] = (0, _react.useState)('');
  const [disputeRamin, setDisputeRamin] = (0, _react.useState)('');
  const quizPacks = [{
    id: 'beginning',
    fa: 'شروع رابطه ما',
    en: 'Our beginning',
    icon: '💌',
    questions: [['اولین چیزی که از دیدن هم به یادت مانده چیست؟', 'What do you remember first about seeing each other?', ['لبخند و نگاه', 'حرف‌های اول', 'حال‌وهوای جمع', 'جزئیات ظاهری'], ['Smile and eyes', 'First words', 'The atmosphere', 'A little detail']], ['برای اولین قرار دونفره کدام را انتخاب می‌کرد؟', 'What would they choose for a first date?', ['کافه دنج', 'قدم‌زدن طولانی', 'شام آرام', 'یک برنامه غیرمنتظره'], ['A cozy café', 'A long walk', 'A quiet dinner', 'A surprise plan']], ['کدام پیام بیشتر دلش را گرم می‌کند؟', 'Which message warms their heart most?', ['دلم برات تنگ شده', 'بهت افتخار می‌کنم', 'مراقب خودت باش', 'یه خبر خوب دارم'], ['I miss you', 'I’m proud of you', 'Take care', 'I have good news']], ['کدام لحظه را دوست دارد دوباره تجربه کند؟', 'Which moment would they relive?', ['اولین گفت‌وگو', 'اولین هدیه', 'اولین سفر', 'یک خنده طولانی'], ['First conversation', 'First gift', 'First trip', 'A long laugh']], ['در شروع رابطه بیشتر چه چیزی جذبش کرد؟', 'What drew them in most at first?', ['مهربانی', 'شوخ‌طبعی', 'فهمیده‌شدن', 'صداقت'], ['Kindness', 'Humor', 'Feeling understood', 'Honesty']], ['اگر داستان آشنایی‌مان فیلم بود، چه سبکی می‌شد؟', 'If our story were a film, what genre?', ['کمدی رمانتیک', 'درام لطیف', 'ماجراجویی', 'فیلم هنری'], ['Rom-com', 'Gentle drama', 'Adventure', 'Indie film']], ['کدام یادگاری را نگه می‌دارد؟', 'Which keepsake would they keep?', ['اولین عکس', 'یک یادداشت', 'بلیط یا رسید', 'هدیه کوچک'], ['First photo', 'A note', 'A ticket or receipt', 'A small gift']], ['وقتی خجالت می‌کشد چه واکنشی دارد؟', 'What do they do when shy?', ['لبخند می‌زند', 'شوخی می‌کند', 'کم‌حرف می‌شود', 'موضوع را عوض می‌کند'], ['Smiles', 'Makes a joke', 'Gets quiet', 'Changes the subject']], ['کدام تعریف بیشتر خوشحالش می‌کند؟', 'Which compliment makes them happiest?', ['زیبایی و جذابیت', 'هوش و توانایی', 'قلب مهربان', 'تلاش و پشتکار'], ['Looks and charm', 'Intelligence', 'Kind heart', 'Effort and persistence']], ['اسم رمز رابطه‌مان چه حال‌وهوایی دارد؟', 'What vibe fits our private couple nickname?', ['بامزه', 'شاعرانه', 'رازآلود', 'خیلی ساده و خودمانی'], ['Funny', 'Poetic', 'Mysterious', 'Simple and familiar']]]
  }, {
    id: 'vibes',
    fa: 'سلیقه و حال‌وهوای ما',
    en: 'Our tastes & vibes',
    icon: '🌷',
    questions: [['برای یک عصر آزاد کدام را انتخاب می‌کند؟', 'How would they spend a free evening?', ['فیلم و خوراکی', 'موسیقی و گپ', 'بیرون‌گردی', 'استراحت در خانه'], ['Movie and snacks', 'Music and chatting', 'Going out', 'Resting at home']], ['کدام هدیه بیشتر ذوق‌زده‌اش می‌کند؟', 'Which gift would delight them most?', ['چیزی کاربردی', 'یادگاری شخصی', 'تجربه دونفره', 'چیزی دست‌ساز'], ['Something useful', 'A personal keepsake', 'A shared experience', 'Something handmade']], ['در سفر بیشتر دنبال چیست؟', 'What do they seek on a trip?', ['غذاهای تازه', 'منظره و طبیعت', 'کشف شهر', 'آرامش و استراحت'], ['New food', 'Scenery and nature', 'Exploring a city', 'Peace and rest']], ['وقتی خسته است چه چیزی حالش را بهتر می‌کند؟', 'What helps when they are tired?', ['کمی سکوت', 'آغوش و محبت', 'یک خوراکی خوشمزه', 'حرف زدن'], ['Some quiet', 'A hug and affection', 'A tasty treat', 'Talking']], ['کدام فضای خانه را بیشتر دوست دارد؟', 'Which home atmosphere do they prefer?', ['روشن و مینیمال', 'گرم و پر از رنگ', 'مرتب و کاربردی', 'دنج با نور ملایم'], ['Bright and minimal', 'Warm and colorful', 'Tidy and practical', 'Cozy with soft light']], ['برای انتخاب موسیقی چه چیزی مهم‌تر است؟', 'What matters most in music?', ['ملودی', 'کلام و شعر', 'ریتم', 'حسی که منتقل می‌کند'], ['Melody', 'Lyrics', 'Rhythm', 'The feeling it gives']], ['اگر یک مهارت تازه یاد بگیرد چه می‌کند؟', 'What would they do with a new skill?', ['همان روز امتحانش می‌کند', 'اول تحقیق می‌کند', 'با هم تمرین می‌کند', 'آرام‌آرام پیش می‌رود'], ['Try it right away', 'Research first', 'Practice together', 'Take it slowly']], ['کدام خوراکی برای خوشحال‌کردنش بهتر است؟', 'Which treat cheers them up?', ['شیرینی', 'غذای محبوبش', 'نوشیدنی گرم', 'میوه و خوراکی سبک'], ['Something sweet', 'Favorite meal', 'A warm drink', 'Fruit or a light snack']], ['در عکس دونفره چه ژستی را ترجیح می‌دهد؟', 'What pose do they like in couple photos?', ['خنده طبیعی', 'بغل صمیمی', 'ژست هنری', 'عکس بی‌خبر'], ['Natural laughter', 'A close hug', 'An artsy pose', 'A candid shot']], ['روز ایده‌آل دونفره برایش چطور تمام می‌شود؟', 'How should a perfect day together end?', ['گفت‌وگوی طولانی', 'تماشای فیلم', 'قدم‌زدن شبانه', 'آرامش کنار هم'], ['A long talk', 'Watching a film', 'A night walk', 'Quiet time together']]]
  }, {
    id: 'distance',
    fa: 'روزهای دوری',
    en: 'Days apart',
    icon: '🌙',
    questions: [['در روز شلوغ چه پیامی بیشتر خوشحالش می‌کند؟', 'What message brightens a busy day?', ['فقط یک قلب', 'یک ویس کوتاه', 'یک عکس از روزت', 'چند خط محبت‌آمیز'], ['Just a heart', 'A short voice note', 'A photo from your day', 'A few loving lines']], ['تماس دونفره را چطور دوست دارد؟', 'What kind of call do they enjoy?', ['کوتاه و پرانرژی', 'طولانی و خودمانی', 'هم‌زمان کارهای خودمان', 'تماس تصویری'], ['Short and upbeat', 'Long and relaxed', 'Doing our own things together', 'Video call']], ['وقتی دلتنگ است چه چیزی کمکش می‌کند؟', 'What helps when they miss you?', ['دیدن عکس‌ها', 'شنیدن صدایت', 'برنامه‌ریزی دیدار بعدی', 'یادآوری خاطره‌ها'], ['Looking at photos', 'Hearing your voice', 'Planning the next visit', 'Remembering moments']], ['کدام سورپرایز از راه دور را دوست دارد؟', 'Which long-distance surprise would they love?', ['غذای سفارش‌داده‌شده', 'نامه یا کارت', 'هدیه کوچک', 'قرار آنلاین فیلم'], ['Delivered food', 'A letter or card', 'A small gift', 'An online movie date']], ['اگر اختلاف ساعت اذیت کند چه می‌کند؟', 'What would they do about a time difference?', ['برنامه ثابت می‌چیند', 'پیام‌های زمان‌بندی‌شده', 'تماس کوتاه هر وقت شد', 'آخر هفته جبران می‌کند'], ['Set a routine', 'Scheduled messages', 'Short calls when possible', 'Make up on weekends']], ['کدام چیز حس نزدیکی می‌دهد؟', 'What creates a sense of closeness?', ['عکس‌های روزمره', 'برنامه مشترک', 'حرف از آینده', 'کار کوچک هم‌زمان'], ['Everyday photos', 'A shared plan', 'Talking about the future', 'A small activity together']], ['بعد از یک روز سخت چه انتظاری دارد؟', 'What do they need after a hard day?', ['شنیده‌شدن', 'راه‌حل و کمک', 'حواس‌پرتی شیرین', 'استراحت و زمان'], ['To be heard', 'Solutions and help', 'A sweet distraction', 'Rest and time']], ['برای دیدار بعدی اول چه چیزی را آماده می‌کند؟', 'What do they prepare first for the next visit?', ['لیست جاها', 'هدیه و یادگاری', 'برنامه غذاها', 'فقط شمارش معکوس'], ['A list of places', 'A gift or keepsake', 'A food list', 'Just the countdown']], ['کدام نشانه کوچک عشق از دور اثرگذارتر است؟', 'Which small sign of love matters most from afar?', ['پیگیری حال', 'یادآوری جزئیات', 'وقت گذاشتن', 'حمایت از هدف‌ها'], ['Checking in', 'Remembering details', 'Making time', 'Supporting goals']], ['وقتی بالاخره همدیگر را می‌بینید چه می‌کند؟', 'What do they do when you finally meet?', ['محکم بغل می‌کند', 'اول لبخند و نگاه', 'حرف‌های نگفته را می‌گوید', 'برای بیرون رفتن آماده است'], ['A big hug', 'A smile and a look', 'Says everything unsaid', 'Ready to go out']]]
  }];
  const quizOverrides = (_data$quizCustomQuest = data.quizCustomQuestions) !== null && _data$quizCustomQuest !== void 0 ? _data$quizCustomQuest : [];
  const packQuestions = packId => {
    const pack = quizPacks.find(x => x.id === packId);
    const defaults = pack ? pack.questions.map((q, index) => ({
      id: pack.id + '-' + index,
      packId: pack.id,
      fa: q[0],
      en: q[1],
      optionsFa: q[2],
      optionsEn: q[3]
    })) : [];
    const byId = new Map(quizOverrides.filter(q => q.packId === packId).map(q => [q.id, q]));
    const merged = defaults.map(q => {
      var _byId$get;
      return (_byId$get = byId.get(q.id)) !== null && _byId$get !== void 0 ? _byId$get : q;
    }).filter(q => !q.hidden);
    const extras = quizOverrides.filter(q => q.packId === packId && !defaults.some(d => d.id === q.id) && !q.hidden);
    return [...merged, ...extras];
  };
  const activeQuizQuestions = packQuestions(quizPackId);
  const quizProgress = packId => {
    const qs = packQuestions(packId);
    const done = qs.filter(q => {
      var _data$quizResponses;
      const a = (_data$quizResponses = data.quizResponses) === null || _data$quizResponses === void 0 || (_data$quizResponses = _data$quizResponses[packId]) === null || _data$quizResponses === void 0 ? void 0 : _data$quizResponses[q.id];
      return (a === null || a === void 0 ? void 0 : a.Kimia) !== undefined && (a === null || a === void 0 ? void 0 : a.Ramin) !== undefined;
    }).length;
    return {
      done,
      total: qs.length
    };
  };
  const saveQuizQuestion = () => {
    const options = quizCustomOptions.map(option => option.trim()).filter(Boolean);
    if (!quizCustomText.trim() || options.length < 2) return;
    if (quizEditing) {
      const item = {
        ...quizEditing,
        fa: quizCustomText.trim(),
        en: language === 'fa' ? quizEditing.en : quizCustomText.trim(),
        optionsFa: language === 'fa' ? options : quizEditing.optionsFa,
        optionsEn: language === 'fa' ? quizEditing.optionsEn : options,
        hidden: false
      };
      setData(old => {
        var _old$quizCustomQuesti;
        return {
          ...old,
          quizCustomQuestions: [...((_old$quizCustomQuesti = old.quizCustomQuestions) !== null && _old$quizCustomQuesti !== void 0 ? _old$quizCustomQuesti : []).filter(q => q.id !== item.id), item]
        };
      });
    } else {
      const item = {
        id: crypto.randomUUID(),
        packId: quizPackId,
        fa: quizCustomText.trim(),
        en: quizCustomText.trim(),
        optionsFa: options,
        optionsEn: options
      };
      setData(old => {
        var _old$quizCustomQuesti2;
        return {
          ...old,
          quizCustomQuestions: [...((_old$quizCustomQuesti2 = old.quizCustomQuestions) !== null && _old$quizCustomQuesti2 !== void 0 ? _old$quizCustomQuesti2 : []), item]
        };
      });
    }
    setQuizCustomText('');
    setQuizCustomOptions(['', '', '', '']);
    setQuizShowCreator(false);
    setQuizEditing(null);
  };
  const startEditQuiz = q => {
    setQuizEditing(q);
    setQuizCustomText(language === 'fa' ? q.fa : q.en);
    setQuizCustomOptions([...(language === 'fa' ? q.optionsFa : q.optionsEn), '', '', ''].slice(0, 4));
    setQuizShowCreator(true);
  };
  const deleteQuiz = q => {
    if (!window.confirm(tr('این سؤال حذف شود؟ پاسخ‌هایش نگه داشته می‌شود.', 'Delete this question? Answers are kept.'))) return;
    const isDefault = quizPacks.some(pack => pack.id === q.packId && pack.questions.some((_, i) => pack.id + '-' + i === q.id));
    setData(old => {
      var _old$quizCustomQuesti3, _old$quizCustomQuesti4;
      return {
        ...old,
        quizCustomQuestions: isDefault ? [...((_old$quizCustomQuesti3 = old.quizCustomQuestions) !== null && _old$quizCustomQuesti3 !== void 0 ? _old$quizCustomQuesti3 : []).filter(x => x.id !== q.id), {
          ...q,
          hidden: true
        }] : ((_old$quizCustomQuesti4 = old.quizCustomQuestions) !== null && _old$quizCustomQuesti4 !== void 0 ? _old$quizCustomQuesti4 : []).filter(x => x.id !== q.id)
      };
    });
  };
  const restoreQuizDefaults = () => {
    if (!window.confirm(tr('سؤال‌های پیش‌فرض این دسته برگردند؟ سؤال‌های خودتان می‌مانند.', 'Restore default questions? Your own questions stay.'))) return;
    setData(old => {
      var _old$quizCustomQuesti5;
      return {
        ...old,
        quizCustomQuestions: ((_old$quizCustomQuesti5 = old.quizCustomQuestions) !== null && _old$quizCustomQuesti5 !== void 0 ? _old$quizCustomQuesti5 : []).filter(q => !(q.packId === quizPackId && quizPacks.some(pack => pack.id === q.packId && pack.questions.some((_, i) => pack.id + '-' + i === q.id))))
      };
    });
  };
  return {
    language,
    tr,
    data,
    setData,
    quizRole,
    setQuizRole,
    quizOption,
    setQuizOption,
    quizCompared,
    setQuizCompared,
    funTab,
    setFunTab,
    quizPackId,
    setQuizPackId,
    quizCustomText,
    setQuizCustomText,
    quizCustomOptions,
    setQuizCustomOptions,
    quizShowCreator,
    setQuizShowCreator,
    quizEditing,
    setQuizEditing,
    wheelCategory,
    setWheelCategory,
    wheelSpinning,
    setWheelSpinning,
    wheelRotation,
    setWheelRotation,
    wheelResult,
    setWheelResult,
    wheelNewItem,
    setWheelNewItem,
    disputeTopic,
    setDisputeTopic,
    disputeKimia,
    setDisputeKimia,
    disputeRamin,
    setDisputeRamin,
    quizPacks,
    activeQuizQuestions,
    quizProgress,
    saveQuizQuestion,
    startEditQuiz,
    deleteQuiz,
    restoreQuizDefaults
  };
}

})

Kimia.define("tabs/fun/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = FunTab;
var _lucideReact = get("icons");
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/fun/model");
var _helpers = get("app/helpers");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function FunTab(props) {
  var _data$wheelItems, _data$wheelItems2, _data$wheelItems4, _data$wheelItems6, _data$wheelItems7, _data$disputes;
  const {
    language,
    tr,
    data,
    setData,
    quizRole,
    setQuizRole,
    quizOption,
    setQuizOption,
    quizCompared,
    setQuizCompared,
    funTab,
    setFunTab,
    quizPackId,
    setQuizPackId,
    quizCustomText,
    setQuizCustomText,
    quizCustomOptions,
    setQuizCustomOptions,
    quizShowCreator,
    setQuizShowCreator,
    quizEditing,
    setQuizEditing,
    wheelCategory,
    setWheelCategory,
    wheelSpinning,
    setWheelSpinning,
    wheelRotation,
    setWheelRotation,
    wheelResult,
    setWheelResult,
    wheelNewItem,
    setWheelNewItem,
    disputeTopic,
    setDisputeTopic,
    disputeKimia,
    setDisputeKimia,
    disputeRamin,
    setDisputeRamin,
    quizPacks,
    activeQuizQuestions,
    quizProgress,
    saveQuizQuestion,
    startEditQuiz,
    deleteQuiz,
    restoreQuizDefaults
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card couple-fun",
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "fun"
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "fun-hero fun-hero-compact",
      children: [(0, _jsxRuntime.jsx)("span", {
        className: "fun-hero-icon",
        children: (0, _jsxRuntime.jsx)(_lucideReact.Dices, {
          size: 25
        })
      }), (0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("span", {
          className: "eyebrow",
          children: "PLAY \xB7 TALK \xB7 FALL IN LOVE AGAIN"
        }), (0, _jsxRuntime.jsx)("h3", {
          children: tr('بازی و سرگرمی', 'Games & Fun')
        }), (0, _jsxRuntime.jsx)("p", {
          children: tr('هر روز یک بهانه تازه برای خندیدن، شناختن و نزدیک‌تر شدن.', 'A new reason every day to laugh, learn and feel closer.')
        })]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "fun-main-tabs",
      role: "tablist",
      "aria-label": tr('بخش‌های سرگرمی', 'Fun sections'),
      children: [(0, _jsxRuntime.jsxs)("button", {
        type: "button",
        role: "tab",
        "aria-selected": funTab === 'quiz',
        className: 'quiz-tab' + (funTab === 'quiz' ? ' active' : ''),
        onClick: () => setFunTab('quiz'),
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Gamepad2, {
          size: 17
        }), tr('بهتر بشناسیم', 'Know each other')]
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        role: "tab",
        "aria-selected": funTab === 'wheel',
        className: 'wheel-tab' + (funTab === 'wheel' ? ' active' : ''),
        onClick: () => setFunTab('wheel'),
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Dices, {
          size: 17
        }), tr('گردونه شانس', 'Lucky wheel')]
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        role: "tab",
        "aria-selected": funTab === 'dispute',
        className: 'dispute-tab' + (funTab === 'dispute' ? ' active' : ''),
        onClick: () => setFunTab('dispute'),
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Heart, {
          size: 17
        }), tr('آشتی و گفت‌وگو', 'Peace & Talk')]
      })]
    }), funTab === 'wheel' && (0, _jsxRuntime.jsxs)("section", {
      className: "wheel-section wheel-tab-panel",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "wheel-category-tabs",
        children: [(0, _jsxRuntime.jsx)("button", {
          className: wheelCategory === 'surprise' ? 'active' : '',
          onClick: () => {
            setWheelCategory('surprise');
            setWheelResult('');
          },
          children: tr('بامزه و سوپرایز', 'Fun & surprise')
        }), (0, _jsxRuntime.jsx)("button", {
          className: wheelCategory === 'decision' ? 'active' : '',
          onClick: () => {
            setWheelCategory('decision');
            setWheelResult('');
          },
          children: tr('تصمیم‌گیری', 'Decision')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "wheel-stage",
        children: [(0, _jsxRuntime.jsx)("div", {
          className: "wheel-pointer",
          children: "\u25BC"
        }), (0, _jsxRuntime.jsx)(_helpers.WheelGraphic, {
          items: ((_data$wheelItems = data.wheelItems) !== null && _data$wheelItems !== void 0 ? _data$wheelItems : []).filter(x => x.category === wheelCategory),
          spinning: wheelSpinning,
          rotation: wheelRotation
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "wheel-legend",
        children: ((_data$wheelItems2 = data.wheelItems) !== null && _data$wheelItems2 !== void 0 ? _data$wheelItems2 : []).filter(x => x.category === wheelCategory).map((item, i) => {
          var _data$wheelItems3;
          return (0, _jsxRuntime.jsxs)("span", {
            children: [(0, _jsxRuntime.jsx)("i", {
              style: {
                background: (0, _helpers.wheelColor)(i, ((_data$wheelItems3 = data.wheelItems) !== null && _data$wheelItems3 !== void 0 ? _data$wheelItems3 : []).filter(x => x.category === wheelCategory).length).fill
              }
            }), item.text]
          }, item.id);
        })
      }), (0, _jsxRuntime.jsxs)("button", {
        className: "primary-button wheel-spin-button",
        disabled: wheelSpinning || ((_data$wheelItems4 = data.wheelItems) !== null && _data$wheelItems4 !== void 0 ? _data$wheelItems4 : []).filter(x => x.category === wheelCategory).length === 0,
        onClick: () => {
          var _data$wheelItems5;
          const items = ((_data$wheelItems5 = data.wheelItems) !== null && _data$wheelItems5 !== void 0 ? _data$wheelItems5 : []).filter(x => x.category === wheelCategory);
          if (!items.length) return;
          setWheelSpinning(true);
          setWheelResult('');
          const index = Math.floor(Math.random() * items.length);
          setWheelRotation(v => v + 1440 + Math.floor(Math.random() * 360) + index * 360 / items.length);
          window.setTimeout(() => {
            setWheelResult(items[index].text);
            setWheelSpinning(false);
          }, 2200);
        },
        children: [(0, _jsxRuntime.jsx)(_lucideReact.RotateCw, {
          size: 17
        }), wheelSpinning ? tr('در حال چرخش…', 'Spinning…') : tr('بچرخون ببینیم چی می‌شه!', 'Spin it!')]
      }), wheelResult && (0, _jsxRuntime.jsxs)("div", {
        className: "wheel-result",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: "\uD83C\uDF89"
        }), (0, _jsxRuntime.jsx)("strong", {
          children: wheelResult
        }), (0, _jsxRuntime.jsx)("small", {
          children: tr('حکم گردونه صادر شد؛ با لبخند اجراش کنید!', 'The wheel has spoken—make it a happy one!')
        })]
      }), (0, _jsxRuntime.jsxs)("details", {
        className: "wheel-item-details",
        children: [(0, _jsxRuntime.jsxs)("summary", {
          children: [(0, _jsxRuntime.jsx)("span", {
            children: tr('مدیریت آیتم‌های گردونه', 'Manage wheel items')
          }), (0, _jsxRuntime.jsxs)("small", {
            children: [((_data$wheelItems6 = data.wheelItems) !== null && _data$wheelItems6 !== void 0 ? _data$wheelItems6 : []).filter(x => x.category === wheelCategory).length, " ", tr('آیتم', 'items'), " \xB7 ", tr('افزودن، ویرایش و حذف', 'Add, edit & remove')]
          })]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "wheel-item-editor",
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "wheel-add-row",
            children: [(0, _jsxRuntime.jsx)("input", {
              value: wheelNewItem,
              onChange: e => setWheelNewItem(e.target.value),
              placeholder: tr('یک ایده بامزه اضافه کنید…', 'Add a fun idea…')
            }), (0, _jsxRuntime.jsxs)("button", {
              className: "soft-button",
              disabled: !wheelNewItem.trim(),
              onClick: () => {
                setData(old => {
                  var _old$wheelItems;
                  return {
                    ...old,
                    wheelItems: [...((_old$wheelItems = old.wheelItems) !== null && _old$wheelItems !== void 0 ? _old$wheelItems : []), {
                      id: crypto.randomUUID(),
                      category: wheelCategory,
                      text: wheelNewItem.trim()
                    }]
                  };
                });
                setWheelNewItem('');
              },
              children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
                size: 15
              }), tr('افزودن', 'Add')]
            })]
          }), (0, _jsxRuntime.jsx)("div", {
            className: "wheel-items-list",
            children: ((_data$wheelItems7 = data.wheelItems) !== null && _data$wheelItems7 !== void 0 ? _data$wheelItems7 : []).filter(x => x.category === wheelCategory).map(item => (0, _jsxRuntime.jsxs)("div", {
              children: [(0, _jsxRuntime.jsx)("span", {
                children: item.text
              }), (0, _jsxRuntime.jsx)("button", {
                "aria-label": tr('ویرایش', 'Edit'),
                onClick: () => {
                  const value = window.prompt(tr('متن جدید آیتم', 'Edit item'), item.text);
                  if (value !== null && value !== void 0 && value.trim()) setData(old => {
                    var _old$wheelItems2;
                    return {
                      ...old,
                      wheelItems: ((_old$wheelItems2 = old.wheelItems) !== null && _old$wheelItems2 !== void 0 ? _old$wheelItems2 : []).map(x => x.id === item.id ? {
                        ...x,
                        text: value.trim()
                      } : x)
                    };
                  });
                },
                children: (0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                  size: 14
                })
              }), (0, _jsxRuntime.jsx)("button", {
                "aria-label": tr('حذف', 'Delete'),
                onClick: () => setData(old => {
                  var _old$wheelItems3;
                  return {
                    ...old,
                    wheelItems: ((_old$wheelItems3 = old.wheelItems) !== null && _old$wheelItems3 !== void 0 ? _old$wheelItems3 : []).filter(x => x.id !== item.id)
                  };
                }),
                children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                  size: 14
                })
              })]
            }, item.id))
          })]
        })]
      })]
    }), funTab === 'dispute' && (0, _jsxRuntime.jsxs)("section", {
      className: "dispute-section dispute-tab-panel",
      children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
        kind: "peace"
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "fun-section-title",
        children: [(0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("h4", {
            children: tr('آشتی و گفت‌وگو', 'Peace & Talk')
          }), (0, _jsxRuntime.jsx)("p", {
            children: tr('هر دو دیدگاه را ثبت کنید؛ بعد باهم راهی پیدا کنید.', 'Save both views, then find a way forward together.')
          })]
        }), (0, _jsxRuntime.jsx)(_lucideReact.Heart, {
          size: 22
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "dispute-form",
        children: [(0, _jsxRuntime.jsxs)("label", {
          children: [tr('موضوع اختلاف یا تصمیم', 'Topic'), (0, _jsxRuntime.jsx)("input", {
            value: disputeTopic,
            onChange: e => setDisputeTopic(e.target.value),
            placeholder: tr('مثلاً برای دیدار بعدی کجا برویم؟', 'e.g. Where should we go next time?')
          })]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "dispute-opinions dispute-editors",
          children: [(0, _jsxRuntime.jsxs)("label", {
            className: "kimia-opinion",
            children: [(0, _jsxRuntime.jsxs)("span", {
              children: ["\uD83D\uDC97 ", tr('نظر کیمیا', 'Kimia’s view')]
            }), (0, _jsxRuntime.jsx)("textarea", {
              value: disputeKimia,
              onChange: e => setDisputeKimia(e.target.value),
              placeholder: tr('من ترجیح می‌دهم…', 'I would prefer…')
            })]
          }), (0, _jsxRuntime.jsxs)("label", {
            className: "ramin-opinion",
            children: [(0, _jsxRuntime.jsxs)("span", {
              children: ["\uD83D\uDC99 ", tr('نظر رامین', 'Ramin’s view')]
            }), (0, _jsxRuntime.jsx)("textarea", {
              value: disputeRamin,
              onChange: e => setDisputeRamin(e.target.value),
              placeholder: tr('من ترجیح می‌دهم…', 'I would prefer…')
            })]
          })]
        }), (0, _jsxRuntime.jsxs)("button", {
          className: "primary-button",
          disabled: !disputeTopic.trim(),
          onClick: () => {
            setData(old => {
              var _old$disputes;
              return {
                ...old,
                disputes: [{
                  id: crypto.randomUUID(),
                  topic: disputeTopic.trim(),
                  kimia: disputeKimia,
                  ramin: disputeRamin,
                  status: 'talking',
                  createdAt: new Date().toISOString()
                }, ...((_old$disputes = old.disputes) !== null && _old$disputes !== void 0 ? _old$disputes : [])]
              };
            });
            setDisputeTopic('');
            setDisputeKimia('');
            setDisputeRamin('');
          },
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), tr('ثبت موضوع', 'Save topic')]
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "dispute-list",
        children: [...((_data$disputes = data.disputes) !== null && _data$disputes !== void 0 ? _data$disputes : [])].sort((a, b) => Number(a.status === 'solved') - Number(b.status === 'solved')).map(item => (0, _jsxRuntime.jsxs)("article", {
          className: 'dispute-card' + (item.status === 'solved' ? ' solved' : ''),
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "dispute-card-head",
            children: [(0, _jsxRuntime.jsx)("strong", {
              children: item.topic
            }), item.status === 'solved' && (0, _jsxRuntime.jsxs)("span", {
              className: "dispute-solved-badge",
              children: ["\uD83D\uDC97 ", tr('حل شد، آفرین به ما', 'Resolved — well done us')]
            }), (0, _jsxRuntime.jsxs)("select", {
              value: item.status,
              onChange: e => setData(old => {
                var _old$disputes2;
                return {
                  ...old,
                  disputes: ((_old$disputes2 = old.disputes) !== null && _old$disputes2 !== void 0 ? _old$disputes2 : []).map(x => x.id === item.id ? {
                    ...x,
                    status: e.target.value
                  } : x)
                };
              }),
              children: [(0, _jsxRuntime.jsx)("option", {
                value: "talking",
                children: tr('در حال گفتگو', 'In discussion')
              }), (0, _jsxRuntime.jsx)("option", {
                value: "turns",
                children: tr('نوبت‌به‌نوبت', 'Taking turns')
              }), (0, _jsxRuntime.jsx)("option", {
                value: "solved",
                children: tr('حل‌شده', 'Resolved')
              })]
            })]
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "dispute-opinions",
            children: [(0, _jsxRuntime.jsxs)("p", {
              className: "kimia-opinion",
              children: [(0, _jsxRuntime.jsx)("b", {
                children: tr('کیمیا:', 'Kimia:')
              }), " ", item.kimia || '—']
            }), (0, _jsxRuntime.jsxs)("p", {
              className: "ramin-opinion",
              children: [(0, _jsxRuntime.jsx)("b", {
                children: tr('رامین:', 'Ramin:')
              }), " ", item.ramin || '—']
            })]
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "dispute-card-actions",
            children: [(0, _jsxRuntime.jsxs)("button", {
              className: "soft-button",
              onClick: () => {
                var _data$wheelItems8;
                setWheelCategory('decision');
                setWheelResult('');
                setFunTab('wheel');
                const items = ((_data$wheelItems8 = data.wheelItems) !== null && _data$wheelItems8 !== void 0 ? _data$wheelItems8 : []).filter(x => x.category === 'decision');
                if (!items.length) return;
                const chosen = items[Math.floor(Math.random() * items.length)];
                setWheelSpinning(true);
                setWheelRotation(v => v + 1440 + Math.floor(Math.random() * 360));
                window.setTimeout(() => {
                  setWheelResult(chosen.text);
                  setWheelSpinning(false);
                }, 2200);
              },
              children: [(0, _jsxRuntime.jsx)(_lucideReact.Dices, {
                size: 16
              }), tr('چرخاندن گردونه برای تصمیم‌گیری', 'Spin the decision wheel')]
            }), (0, _jsxRuntime.jsxs)("button", {
              className: "dispute-delete",
              onClick: () => setData(old => {
                var _old$disputes3;
                return {
                  ...old,
                  disputes: ((_old$disputes3 = old.disputes) !== null && _old$disputes3 !== void 0 ? _old$disputes3 : []).filter(x => x.id !== item.id)
                };
              }),
              children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                size: 14
              }), tr('حذف موضوع', 'Delete topic')]
            })]
          })]
        }, item.id))
      })]
    }), funTab === 'quiz' && (0, _jsxRuntime.jsxs)("section", {
      className: "couples-quiz",
      children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
        kind: "know"
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "quiz-hero",
        children: [(0, _jsxRuntime.jsx)("div", {
          className: "quiz-hero-icon",
          children: (0, _jsxRuntime.jsx)(_lucideReact.Gamepad2, {
            size: 25
          })
        }), (0, _jsxRuntime.jsx)("span", {
          className: "eyebrow",
          children: "TODAY'S LOVE CHALLENGE"
        }), (0, _jsxRuntime.jsx)("h3", {
          children: tr('همدیگر را بهتر بشناسیم', 'Let’s Know Each Other Better')
        }), (0, _jsxRuntime.jsx)("p", {
          children: tr('جواب‌هایتان را جداگانه ثبت کنید و بعد نتیجه را با هم ببینید.', 'Answer separately, then reveal how well you know each other.')
        }), (0, _jsxRuntime.jsx)("div", {
          className: "quiz-postmark",
          children: "\u2661 K + R \xB7 LOVE MAIL \u2661"
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "quiz-pack-grid",
        children: [quizPacks.map(pack => (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: 'quiz-pack ' + (quizPackId === pack.id ? 'active' : ''),
          onClick: () => {
            setQuizPackId(pack.id);
            setQuizCompared(false);
            setQuizOption({});
          },
          children: [(0, _jsxRuntime.jsx)("span", {
            children: pack.icon
          }), (0, _jsxRuntime.jsx)("strong", {
            children: language === 'fa' ? pack.fa : pack.en
          }), (0, _jsxRuntime.jsxs)("small", {
            children: [quizProgress(pack.id).done, "/", quizProgress(pack.id).total, " ", tr('پاسخ کامل', 'complete')]
          })]
        }, pack.id)), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: 'quiz-pack ' + (quizPackId === 'custom' ? 'active' : ''),
          onClick: () => {
            setQuizPackId('custom');
            setQuizCompared(false);
            setQuizOption({});
          },
          children: [(0, _jsxRuntime.jsx)("span", {
            children: "\u270E"
          }), (0, _jsxRuntime.jsx)("strong", {
            children: tr('سوال‌های خودمان', 'Our questions')
          }), (0, _jsxRuntime.jsxs)("small", {
            children: [quizProgress('custom').done, "/", quizProgress('custom').total, " ", tr('پاسخ کامل', 'complete')]
          })]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "quiz-custom-toggle",
        children: [(0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: "soft-button",
          onClick: () => {
            setQuizEditing(null);
            setQuizCustomText('');
            setQuizCustomOptions(['', '', '', '']);
            setQuizShowCreator(v => !v);
          },
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), tr('افزودن سؤال به این دسته', 'Add a question here')]
        }), quizPackId !== 'custom' && (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: "soft-button",
          onClick: restoreQuizDefaults,
          children: [(0, _jsxRuntime.jsx)(_lucideReact.RotateCw, {
            size: 15
          }), tr('برگرداندن پیش‌فرض‌ها', 'Restore defaults')]
        })]
      }), quizShowCreator && (0, _jsxRuntime.jsxs)("div", {
        className: "quiz-custom-form",
        children: [(0, _jsxRuntime.jsxs)("label", {
          children: [tr('متن سوال', 'Question'), (0, _jsxRuntime.jsx)("input", {
            value: quizCustomText,
            onChange: e => setQuizCustomText(e.target.value)
          })]
        }), (0, _jsxRuntime.jsx)("div", {
          className: "quiz-custom-options",
          children: quizCustomOptions.map((option, index) => (0, _jsxRuntime.jsx)("input", {
            value: option,
            onChange: e => setQuizCustomOptions(old => old.map((v, i) => i === index ? e.target.value : v)),
            placeholder: tr('گزینه', 'Option') + ' ' + (index + 1)
          }, index))
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "primary-button",
          disabled: !quizCustomText.trim() || quizCustomOptions.filter(x => x.trim()).length < 2,
          onClick: saveQuizQuestion,
          children: quizEditing ? tr('ذخیره ویرایش سؤال', 'Save edited question') : tr('ذخیره سوال', 'Save question')
        })]
      }), activeQuizQuestions.length === 0 ? (0, _jsxRuntime.jsxs)("div", {
        className: "quiz-empty",
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Sparkles, {
          size: 28
        }), (0, _jsxRuntime.jsx)("strong", {
          children: tr('هنوز سوال شخصی نساخته‌اید', 'No custom questions yet')
        })]
      }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
        children: [(0, _jsxRuntime.jsxs)("div", {
          className: "quiz-role-picker",
          children: [(0, _jsxRuntime.jsxs)("button", {
            className: quizRole === 'Kimia' ? 'kimia-active' : '',
            onClick: () => {
              setQuizRole('Kimia');
              setQuizOption({});
            },
            children: ["\uD83D\uDC97 ", tr('کیمیا', 'Kimia')]
          }), (0, _jsxRuntime.jsxs)("button", {
            className: quizRole === 'Ramin' ? 'ramin-active' : '',
            onClick: () => {
              setQuizRole('Ramin');
              setQuizOption({});
            },
            children: ["\uD83D\uDC99 ", tr('رامین', 'Ramin')]
          })]
        }), (0, _jsxRuntime.jsx)("div", {
          className: "quiz-question-list",
          children: activeQuizQuestions.map((q, index) => {
            var _data$quizResponses$q, _data$quizResponses;
            const answers = (_data$quizResponses$q = (_data$quizResponses = data.quizResponses) === null || _data$quizResponses === void 0 || (_data$quizResponses = _data$quizResponses[quizPackId]) === null || _data$quizResponses === void 0 ? void 0 : _data$quizResponses[q.id]) !== null && _data$quizResponses$q !== void 0 ? _data$quizResponses$q : {};
            const options = language === 'fa' ? q.optionsFa : q.optionsEn;
            const selected = answers[quizRole];
            return (0, _jsxRuntime.jsxs)("article", {
              className: "quiz-independent-question",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "quiz-question-title",
                children: [(0, _jsxRuntime.jsxs)("small", {
                  children: [tr('پرسش', 'Question'), " ", index + 1]
                }), (0, _jsxRuntime.jsx)("strong", {
                  children: language === 'fa' ? q.fa : q.en
                }), (0, _jsxRuntime.jsxs)("span", {
                  className: "quiz-question-actions",
                  children: [(0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    "aria-label": tr('ویرایش سؤال', 'Edit question'),
                    onClick: () => startEditQuiz(q),
                    children: (0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                      size: 14
                    })
                  }), (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    "aria-label": tr('حذف سؤال', 'Delete question'),
                    onClick: () => deleteQuiz(q),
                    children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                      size: 14
                    })
                  })]
                })]
              }), (0, _jsxRuntime.jsx)("div", {
                className: "quiz-options",
                children: options.map((option, i) => (0, _jsxRuntime.jsxs)("button", {
                  className: (selected === i ? 'selected ' : '') + (quizOption[q.id] === i ? 'pending' : ''),
                  onClick: () => setQuizOption(old => ({
                    ...old,
                    [q.id]: i
                  })),
                  children: [(0, _jsxRuntime.jsx)("span", {
                    children: String.fromCharCode(65 + i)
                  }), option]
                }, i))
              }), (0, _jsxRuntime.jsxs)("button", {
                className: "quiz-save-answer",
                disabled: quizOption[q.id] === undefined,
                onClick: () => {
                  const value = quizOption[q.id];
                  setData(old => {
                    var _old$quizResponses, _old$quizResponses$qu, _old$quizResponses2, _old$quizResponses$qu2, _old$quizResponses3;
                    return {
                      ...old,
                      quizResponses: {
                        ...((_old$quizResponses = old.quizResponses) !== null && _old$quizResponses !== void 0 ? _old$quizResponses : {}),
                        [quizPackId]: {
                          ...((_old$quizResponses$qu = (_old$quizResponses2 = old.quizResponses) === null || _old$quizResponses2 === void 0 ? void 0 : _old$quizResponses2[quizPackId]) !== null && _old$quizResponses$qu !== void 0 ? _old$quizResponses$qu : {}),
                          [q.id]: {
                            ...((_old$quizResponses$qu2 = (_old$quizResponses3 = old.quizResponses) === null || _old$quizResponses3 === void 0 || (_old$quizResponses3 = _old$quizResponses3[quizPackId]) === null || _old$quizResponses3 === void 0 ? void 0 : _old$quizResponses3[q.id]) !== null && _old$quizResponses$qu2 !== void 0 ? _old$quizResponses$qu2 : {}),
                            [quizRole]: value
                          }
                        }
                      }
                    };
                  });
                  setQuizOption(old => ({
                    ...old,
                    [q.id]: undefined
                  }));
                  setQuizCompared(false);
                },
                children: [tr('ثبت پاسخ', 'Save answer'), " \xB7 ", quizRole === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')]
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "quiz-answer-status",
                children: [(0, _jsxRuntime.jsxs)("span", {
                  className: "kimia-status",
                  children: [tr('کیمیا', 'Kimia'), ": ", answers.Kimia === undefined ? tr('در انتظار', 'Pending') : tr('ثبت شد', 'Saved')]
                }), (0, _jsxRuntime.jsxs)("span", {
                  className: "ramin-status",
                  children: [tr('رامین', 'Ramin'), ": ", answers.Ramin === undefined ? tr('در انتظار', 'Pending') : tr('ثبت شد', 'Saved')]
                })]
              })]
            }, q.id);
          })
        }), (0, _jsxRuntime.jsxs)("button", {
          className: "primary-button quiz-compare-button",
          onClick: () => setQuizCompared(true),
          children: [tr('مقایسه جواب‌ها', 'Compare answers'), " \u2728"]
        }), (quizCompared || activeQuizQuestions.length > 0 && quizProgress(quizPackId).done === activeQuizQuestions.length) && (() => {
          let matched = 0,
            compared = 0;
          activeQuizQuestions.forEach(q => {
            var _data$quizResponses2;
            const ans = (_data$quizResponses2 = data.quizResponses) === null || _data$quizResponses2 === void 0 || (_data$quizResponses2 = _data$quizResponses2[quizPackId]) === null || _data$quizResponses2 === void 0 ? void 0 : _data$quizResponses2[q.id];
            if ((ans === null || ans === void 0 ? void 0 : ans.Kimia) !== undefined && (ans === null || ans === void 0 ? void 0 : ans.Ramin) !== undefined) {
              compared++;
              if (ans.Kimia === ans.Ramin) matched++;
            }
          });
          const percent = compared ? Math.round(matched / compared * 100) : 0;
          return (0, _jsxRuntime.jsxs)("div", {
            className: "quiz-compare-results",
            children: [(0, _jsxRuntime.jsxs)("strong", {
              children: [matched, " / ", compared, " ", tr('پاسخ یکسان', 'matching answers')]
            }), (0, _jsxRuntime.jsx)("div", {
              className: "quiz-match-bar",
              children: (0, _jsxRuntime.jsx)("i", {
                style: {
                  width: percent + '%'
                }
              })
            }), (0, _jsxRuntime.jsxs)("b", {
              children: [percent, "% ", tr('تطابق', 'match')]
            }), (0, _jsxRuntime.jsx)("div", {
              className: "quiz-side-by-side",
              children: activeQuizQuestions.map(q => {
                var _data$quizResponses3;
                const ans = (_data$quizResponses3 = data.quizResponses) === null || _data$quizResponses3 === void 0 || (_data$quizResponses3 = _data$quizResponses3[quizPackId]) === null || _data$quizResponses3 === void 0 ? void 0 : _data$quizResponses3[q.id];
                if ((ans === null || ans === void 0 ? void 0 : ans.Kimia) === undefined || (ans === null || ans === void 0 ? void 0 : ans.Ramin) === undefined) return null;
                return (0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("strong", {
                    children: language === 'fa' ? q.fa : q.en
                  }), (0, _jsxRuntime.jsx)("span", {
                    className: "kimia-answer",
                    children: (language === 'fa' ? q.optionsFa : q.optionsEn)[ans.Kimia]
                  }), (0, _jsxRuntime.jsx)("span", {
                    className: "ramin-answer",
                    children: (language === 'fa' ? q.optionsFa : q.optionsEn)[ans.Ramin]
                  }), ans.Kimia === ans.Ramin ? (0, _jsxRuntime.jsxs)("small", {
                    children: ["\u2661 ", tr('هم‌نظر', 'Matched')]
                  }) : (0, _jsxRuntime.jsx)("small", {
                    children: tr('متفاوت؛ فرصت گفت‌وگو', 'Different — talk about it')
                  })]
                }, q.id);
              })
            })]
          });
        })()]
      })]
    })]
  });
}

})
