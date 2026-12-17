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
