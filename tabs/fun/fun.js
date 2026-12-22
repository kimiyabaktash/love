Kimia.define("tabs/fun/screen", (exports, get, session) => {
"use strict";
const { Heart, Plus, Trash2, Pencil, Gamepad2, Sparkles: SparklesIcon, Dices, RotateCw } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { WheelGraphic, wheelColor } = get("app/helpers")
const { useModel } = get("tabs/fun/model")
function Screen(props) {
  var _data$wheelItems, _data$wheelItems2, _data$wheelItems4, _data$wheelItems6, _data$wheelItems7, _data$disputes;
  const {
    language,
    tr,
    data:stored,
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
  } = useModel(props);
  // Only translate untouched built-in wheel choices. Keep edits and persisted records intact.
  const data={...stored,wheelItems:stored.wheelItems?.map(item=>{
    if(!globalThis.Couple||stored.syncMeta?.modified?.wheelItems?.[item.id])return item
    const woman=item.id==='decision-1'
    if(!woman&&item.id!=='decision-2')return item
    const oldName=woman?'\u06a9\u06cc\u0645\u06cc\u0627':'\u0631\u0627\u0645\u06cc\u0646'
    if(![oldName,woman?'زن':'مرد'].some(name=>item.text==='این بار '+name+' انتخاب کند'))return item
    return {...item,text:'این بار '+(woman?globalThis.Couple.woman:globalThis.Couple.man)+' انتخاب کند'}
  })}
  return Dom.element("section", {
    className: "content-card couple-fun",
    children: [Dom.element(SectionArt, {
      kind: "fun"
    }), Dom.element("div", {
      className: "fun-hero fun-hero-compact",
      children: [Dom.element("span", {
        className: "fun-hero-icon",
        children: Dom.element(Dices, {
          size: 25
        })
      }), Dom.element("div", {
        children: [Dom.element("span", {
          className: "eyebrow",
          children: "PLAY \xB7 TALK \xB7 FALL IN LOVE AGAIN"
        }), Dom.element("h3", {
          children: tr('بازی و سرگرمی', 'Games & Fun')
        }), Dom.element("p", {
          children: tr('هر روز یک بهانه تازه برای خندیدن، شناختن و نزدیک‌تر شدن.', 'A new reason every day to laugh, learn and feel closer.')
        })]
      })]
    }), Dom.element("div", {
      className: "fun-main-tabs",
      role: "tablist",
      "aria-label": tr('بخش‌های سرگرمی', 'Fun sections'),
      children: [Dom.element("button", {
        type: "button",
        role: "tab",
        "aria-selected": funTab === 'quiz',
        className: 'quiz-tab' + (funTab === 'quiz' ? ' active' : ''),
        onClick: () => setFunTab('quiz'),
        children: [Dom.element(Gamepad2, {
          size: 17
        }), tr('بهتر بشناسیم', 'Know each other')]
      }), Dom.element("button", {
        type: "button",
        role: "tab",
        "aria-selected": funTab === 'wheel',
        className: 'wheel-tab' + (funTab === 'wheel' ? ' active' : ''),
        onClick: () => setFunTab('wheel'),
        children: [Dom.element(Dices, {
          size: 17
        }), tr('گردونه شانس', 'Lucky wheel')]
      }), Dom.element("button", {
        type: "button",
        role: "tab",
        "aria-selected": funTab === 'dispute',
        className: 'dispute-tab' + (funTab === 'dispute' ? ' active' : ''),
        onClick: () => setFunTab('dispute'),
        children: [Dom.element(Heart, {
          size: 17
        }), tr('آشتی و گفت‌وگو', 'Peace & Talk')]
      })]
    }), funTab === 'wheel' && Dom.element("section", {
      className: "wheel-section wheel-tab-panel",
      children: [Dom.element("div", {
        className: "wheel-category-tabs",
        children: [Dom.element("button", {
          className: wheelCategory === 'surprise' ? 'active' : '',
          onClick: () => {
            setWheelCategory('surprise');
            setWheelResult('');
          },
          children: tr('بامزه و سوپرایز', 'Fun & surprise')
        }), Dom.element("button", {
          className: wheelCategory === 'decision' ? 'active' : '',
          onClick: () => {
            setWheelCategory('decision');
            setWheelResult('');
          },
          children: tr('تصمیم‌گیری', 'Decision')
        })]
      }), Dom.element("div", {
        className: "wheel-stage",
        children: [Dom.element("div", {
          className: "wheel-pointer",
          children: "\u25BC"
        }), Dom.element(WheelGraphic, {
          items: ((_data$wheelItems = data.wheelItems) !== null && _data$wheelItems !== void 0 ? _data$wheelItems : []).filter(x => x.category === wheelCategory),
          spinning: wheelSpinning,
          rotation: wheelRotation
        })]
      }), Dom.element("button", {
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
        children: [Dom.element(RotateCw, {
          size: 17
        }), wheelSpinning ? tr('در حال چرخش…', 'Spinning…') : tr('بچرخونش، ببینیم عشق چی می‌گه!', 'Spin it — see what love says!')]
      }), wheelResult && Dom.element("div", {
        className: "wheel-result",
        children: [Dom.element("span", {
          children: "\uD83C\uDF89"
        }), Dom.element("strong", {
          children: wheelResult
        }), Dom.element("small", {
          children: tr('حکم گردونه صادر شد؛ با لبخند اجراش کنید!', 'The wheel has spoken—make it a happy one!')
        })]
      }), Dom.element("div", {
        className: "wheel-legend",
        children: ((_data$wheelItems2 = data.wheelItems) !== null && _data$wheelItems2 !== void 0 ? _data$wheelItems2 : []).filter(x => x.category === wheelCategory).map((item, i) => {
          var _data$wheelItems3;
          return Dom.element("span", {
            children: [Dom.element("i", {
              style: {
                background: wheelColor(i, ((_data$wheelItems3 = data.wheelItems) !== null && _data$wheelItems3 !== void 0 ? _data$wheelItems3 : []).filter(x => x.category === wheelCategory).length).fill
              }
            }), item.text]
          }, item.id);
        })
      }), Dom.element("details", {
        className: "wheel-item-details",
        children: [Dom.element("summary", {
          children: [Dom.element("span", {
            children: tr('مدیریت آیتم‌های گردونه', 'Manage wheel items')
          }), Dom.element("small", {
            children: [((_data$wheelItems6 = data.wheelItems) !== null && _data$wheelItems6 !== void 0 ? _data$wheelItems6 : []).filter(x => x.category === wheelCategory).length, " ", tr('آیتم', 'items'), " \xB7 ", tr('افزودن، ویرایش و حذف', 'Add, edit & remove')]
          })]
        }), Dom.element("div", {
          className: "wheel-item-editor",
          children: [Dom.element("div", {
            className: "wheel-add-row",
            children: [Dom.element("input", {
              value: wheelNewItem,
              onChange: e => setWheelNewItem(e.target.value),
              placeholder: tr('یک ایده بامزه اضافه کنید…', 'Add a fun idea…')
            }), Dom.element("button", {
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
              children: [Dom.element(Plus, {
                size: 15
              }), tr('افزودن', 'Add')]
            })]
          }), Dom.element("div", {
            className: "wheel-items-list",
            children: ((_data$wheelItems7 = data.wheelItems) !== null && _data$wheelItems7 !== void 0 ? _data$wheelItems7 : []).filter(x => x.category === wheelCategory).map(item => Dom.element("div", {
              children: [Dom.element("span", {
                children: item.text
              }), Dom.element(OverflowMenu, {
                id: 'wheel-' + item.id,
                label: tr('گزینه‌های این آیتم گردونه', 'Wheel item options'),
                wrapClassName: "wheel-item-menu",
                buttonClassName: "wheel-item-menu-button",
                iconSize: 15,
                children: close => Dom.element(Dom.group, {
                  children: [Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    onClick: () => {
                      close();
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
                    children: [Dom.element(Pencil, {
                      size: 15
                    }), tr('ویرایش', 'Edit')]
                  }), Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    className: "danger",
                    onClick: () => {
                      close();
                      if (window.confirm(tr('این آیتم حذف شود؟', 'Delete this item?'))) setData(old => {
                        var _old$wheelItems3;
                        return {
                          ...old,
                          wheelItems: ((_old$wheelItems3 = old.wheelItems) !== null && _old$wheelItems3 !== void 0 ? _old$wheelItems3 : []).filter(x => x.id !== item.id)
                        };
                      });
                    },
                    children: [Dom.element(Trash2, {
                      size: 15
                    }), tr('حذف', 'Delete')]
                  })]
                })
              })]
            }, item.id))
          })]
        })]
      })]
    }), funTab === 'dispute' && Dom.element("section", {
      className: "dispute-section dispute-tab-panel",
      children: [Dom.element(SectionArt, {
        kind: "peace"
      }), Dom.element("div", {
        className: "fun-section-title",
        children: [Dom.element("div", {
          children: [Dom.element("h4", {
            children: tr('آشتی و گفت‌وگو', 'Peace & Talk')
          }), Dom.element("p", {
            children: tr('هر دو دیدگاه را ثبت کنید؛ بعد باهم راهی پیدا کنید.', 'Save both views, then find a way forward together.')
          })]
        }), Dom.element(Heart, {
          size: 22
        })]
      }), Dom.element("div", {
        className: "dispute-form",
        children: [Dom.element("label", {
          children: [tr('موضوع اختلاف یا تصمیم', 'Topic'), Dom.element("input", {
            value: disputeTopic,
            onChange: e => setDisputeTopic(e.target.value),
            placeholder: tr('مثلاً برای دیدار بعدی کجا برویم؟', 'e.g. Where should we go next time?')
          })]
        }), Dom.element("div", {
          className: "dispute-opinions dispute-editors",
          children: [Dom.element("label", {
            className: "kimia-opinion",
            children: [Dom.element("span", {
              children: ["\uD83D\uDC97 ", tr(("نظر "+(globalThis.Couple?.woman??'زن')), ((globalThis.Couple?.woman??'Woman')+"’s view"))]
            }), Dom.element("textarea", {
              value: disputeKimia,
              onChange: e => setDisputeKimia(e.target.value),
              placeholder: tr('من ترجیح می‌دهم…', 'I would prefer…')
            })]
          }), Dom.element("label", {
            className: "ramin-opinion",
            children: [Dom.element("span", {
              children: ["\uD83D\uDC99 ", tr(("نظر "+(globalThis.Couple?.man??'مرد')), ((globalThis.Couple?.man??'Man')+"’s view"))]
            }), Dom.element("textarea", {
              value: disputeRamin,
              onChange: e => setDisputeRamin(e.target.value),
              placeholder: tr('من ترجیح می‌دهم…', 'I would prefer…')
            })]
          })]
        }), Dom.element("button", {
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
          children: [Dom.element(Plus, {
            size: 16
          }), tr('ثبت موضوع', 'Save topic')]
        })]
      }), Dom.element("div", {
        className: "dispute-list",
        children: [...((_data$disputes = data.disputes) !== null && _data$disputes !== void 0 ? _data$disputes : [])].sort((a, b) => Number(a.status === 'solved') - Number(b.status === 'solved')).map(item => Dom.element("article", {
          className: 'dispute-card' + (item.status === 'solved' ? ' solved' : ''),
          children: [Dom.element("div", {
            className: "dispute-card-head",
            children: [Dom.element("strong", {
              children: item.topic
            }), item.status === 'solved' && Dom.element("span", {
              className: "dispute-solved-badge",
              children: ["\uD83D\uDC97 ", tr('حل شد، آفرین به ما', 'Resolved — well done us')]
            }), Dom.element("select", {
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
              children: [Dom.element("option", {
                value: "talking",
                children: tr('در حال گفتگو', 'In discussion')
              }), Dom.element("option", {
                value: "turns",
                children: tr('نوبت‌به‌نوبت', 'Taking turns')
              }), Dom.element("option", {
                value: "solved",
                children: tr('حل‌شده', 'Resolved')
              })]
            })]
          }), Dom.element("div", {
            className: "dispute-opinions",
            children: [Dom.element("p", {
              className: "kimia-opinion",
              children: [Dom.element("b", {
                children: tr(((globalThis.Couple?.woman??'زن')+":"), ((globalThis.Couple?.woman??'Woman')+":"))
              }), " ", item.kimia || '—']
            }), Dom.element("p", {
              className: "ramin-opinion",
              children: [Dom.element("b", {
                children: tr(((globalThis.Couple?.man??'مرد')+":"), ((globalThis.Couple?.man??'Man')+":"))
              }), " ", item.ramin || '—']
            })]
          }), Dom.element("div", {
            className: "dispute-card-actions",
            children: [Dom.element("button", {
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
              children: [Dom.element(Dices, {
                size: 16
              }), tr('چرخاندن گردونه برای تصمیم‌گیری', 'Spin the decision wheel')]
            }), Dom.element(OverflowMenu, {
              id: 'dispute-' + item.id,
              label: tr('گزینه‌های این موضوع', 'Topic options'),
              wrapClassName: "dispute-menu",
              buttonClassName: "dispute-menu-button",
              iconSize: 16,
              children: close => Dom.element("button", {
                type: "button",
                role: "menuitem",
                className: "danger",
                onClick: () => {
                  close();
                  if (window.confirm(tr('این موضوع حذف شود؟', 'Delete this topic?'))) setData(old => {
                    var _old$disputes3;
                    return {
                      ...old,
                      disputes: ((_old$disputes3 = old.disputes) !== null && _old$disputes3 !== void 0 ? _old$disputes3 : []).filter(x => x.id !== item.id)
                    };
                  });
                },
                children: [Dom.element(Trash2, {
                  size: 15
                }), tr('حذف موضوع', 'Delete topic')]
              })
            })]
          })]
        }, item.id))
      })]
    }), funTab === 'quiz' && Dom.element("section", {
      className: "couples-quiz",
      children: [Dom.element(SectionArt, {
        kind: "know"
      }), Dom.element("div", {
        className: "quiz-hero",
        children: [Dom.element("div", {
          className: "quiz-hero-icon",
          children: Dom.element(Gamepad2, {
            size: 25
          })
        }), Dom.element("span", {
          className: "eyebrow",
          children: "TODAY'S LOVE CHALLENGE"
        }), Dom.element("h3", {
          children: tr('همدیگر را بهتر بشناسیم', 'Let’s Know Each Other Better')
        }), Dom.element("p", {
          children: tr('جواب‌هایتان را جداگانه ثبت کنید و بعد نتیجه را با هم ببینید.', 'Answer separately, then reveal how well you know each other.')
        }), Dom.element("div", {
          className: "quiz-postmark",
          children: "\u2661 K + R \xB7 LOVE MAIL \u2661"
        })]
      }), Dom.element("div", {
        className: "quiz-pack-grid",
        children: [quizPacks.map(pack => Dom.element("button", {
          type: "button",
          className: 'quiz-pack ' + (quizPackId === pack.id ? 'active' : ''),
          onClick: () => {
            setQuizPackId(pack.id);
            setQuizCompared(false);
            setQuizOption({});
          },
          children: [Dom.element("span", {
            children: pack.icon
          }), Dom.element("strong", {
            children: language === 'fa' ? pack.fa : pack.en
          }), Dom.element("small", {
            children: [quizProgress(pack.id).done, "/", quizProgress(pack.id).total, " ", tr('پاسخ کامل', 'complete')]
          })]
        }, pack.id)), Dom.element("button", {
          type: "button",
          className: 'quiz-pack ' + (quizPackId === 'custom' ? 'active' : ''),
          onClick: () => {
            setQuizPackId('custom');
            setQuizCompared(false);
            setQuizOption({});
          },
          children: [Dom.element("span", {
            children: "\u270E"
          }), Dom.element("strong", {
            children: tr('سوال‌های خودمان', 'Our questions')
          }), Dom.element("small", {
            children: [quizProgress('custom').done, "/", quizProgress('custom').total, " ", tr('پاسخ کامل', 'complete')]
          })]
        })]
      }), Dom.element("div", {
        className: "quiz-custom-toggle",
        children: [Dom.element("button", {
          type: "button",
          className: "soft-button",
          onClick: () => {
            setQuizEditing(null);
            setQuizCustomText('');
            setQuizCustomOptions(['', '', '', '']);
            setQuizShowCreator(v => !v);
          },
          children: [Dom.element(Plus, {
            size: 16
          }), tr('افزودن سؤال به این دسته', 'Add a question here')]
        }), quizPackId !== 'custom' && Dom.element("button", {
          type: "button",
          className: "soft-button",
          onClick: restoreQuizDefaults,
          children: [Dom.element(RotateCw, {
            size: 15
          }), tr('برگرداندن پیش‌فرض‌ها', 'Restore defaults')]
        })]
      }), quizShowCreator && Dom.element("div", {
        className: "quiz-custom-form",
        children: [Dom.element("label", {
          children: [tr('متن سوال', 'Question'), Dom.element("input", {
            value: quizCustomText,
            onChange: e => setQuizCustomText(e.target.value)
          })]
        }), Dom.element("div", {
          className: "quiz-custom-options",
          children: quizCustomOptions.map((option, index) => Dom.element("input", {
            value: option,
            onChange: e => setQuizCustomOptions(old => old.map((v, i) => i === index ? e.target.value : v)),
            placeholder: tr('گزینه', 'Option') + ' ' + (index + 1)
          }, index))
        }), Dom.element("button", {
          type: "button",
          className: "primary-button",
          disabled: !quizCustomText.trim() || quizCustomOptions.filter(x => x.trim()).length < 2,
          onClick: saveQuizQuestion,
          children: quizEditing ? tr('ذخیره ویرایش سؤال', 'Save edited question') : tr('ذخیره سوال', 'Save question')
        })]
      }), activeQuizQuestions.length === 0 ? Dom.element("div", {
        className: "quiz-empty",
        children: [Dom.element(SparklesIcon, {
          size: 28
        }), Dom.element("strong", {
          children: tr('هنوز سوال شخصی نساخته‌اید', 'No custom questions yet')
        })]
      }) : Dom.element(Dom.group, {
        children: [Dom.element("div", {
          className: "quiz-role-picker",
          children: [Dom.element("button", {
            className: quizRole === 'Kimia' ? 'kimia-active' : '',
            onClick: () => {
              setQuizRole('Kimia');
              setQuizOption({});
            },
            children: ["\uD83D\uDC97 ", tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman'))]
          }), Dom.element("button", {
            className: quizRole === 'Ramin' ? 'ramin-active' : '',
            onClick: () => {
              setQuizRole('Ramin');
              setQuizOption({});
            },
            children: ["\uD83D\uDC99 ", tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))]
          })]
        }), Dom.element("div", {
          className: "quiz-question-list",
          children: activeQuizQuestions.map((q, index) => {
            var _data$quizResponses$q, _data$quizResponses;
            const answers = (_data$quizResponses$q = (_data$quizResponses = data.quizResponses) === null || _data$quizResponses === void 0 || (_data$quizResponses = _data$quizResponses[quizPackId]) === null || _data$quizResponses === void 0 ? void 0 : _data$quizResponses[q.id]) !== null && _data$quizResponses$q !== void 0 ? _data$quizResponses$q : {};
            const options = language === 'fa' ? q.optionsFa : q.optionsEn;
            const selected = answers[quizRole];
            return Dom.element("article", {
              className: "quiz-independent-question",
              children: [Dom.element("div", {
                className: "quiz-question-title",
                children: [Dom.element("small", {
                  children: [tr('پرسش', 'Question'), " ", index + 1]
                }), Dom.element("strong", {
                  children: language === 'fa' ? q.fa : q.en
                }), Dom.element("span", {
                  className: "quiz-question-actions",
                  children: Dom.element(OverflowMenu, {
                    id: 'quiz-' + q.id,
                    label: tr('گزینه‌های این سؤال', 'Question options'),
                    wrapClassName: "quiz-question-menu",
                    buttonClassName: "quiz-question-menu-button",
                    iconSize: 15,
                    children: close => Dom.element(Dom.group, {
                      children: [Dom.element("button", {
                        type: "button",
                        role: "menuitem",
                        onClick: () => {
                          close();
                          startEditQuiz(q);
                        },
                        children: [Dom.element(Pencil, {
                          size: 15
                        }), tr('ویرایش سؤال', 'Edit question')]
                      }), Dom.element("button", {
                        type: "button",
                        role: "menuitem",
                        className: "danger",
                        onClick: () => {
                          close();
                          deleteQuiz(q);
                        },
                        children: [Dom.element(Trash2, {
                          size: 15
                        }), tr('حذف سؤال', 'Delete question')]
                      })]
                    })
                  })
                })]
              }), Dom.element("div", {
                className: "quiz-options",
                children: options.map((option, i) => Dom.element("button", {
                  className: (selected === i ? 'selected ' : '') + (quizOption[q.id] === i ? 'pending' : ''),
                  onClick: () => setQuizOption(old => ({
                    ...old,
                    [q.id]: i
                  })),
                  children: [Dom.element("span", {
                    children: String.fromCharCode(65 + i)
                  }), option]
                }, i))
              }), Dom.element("button", {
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
                children: [tr('ثبت پاسخ', 'Save answer'), " \xB7 ", quizRole === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))]
              }), Dom.element("div", {
                className: "quiz-answer-status",
                children: [Dom.element("span", {
                  className: "kimia-status",
                  children: [tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')), ": ", answers.Kimia === undefined ? tr('در انتظار', 'Pending') : tr('ثبت شد', 'Saved')]
                }), Dom.element("span", {
                  className: "ramin-status",
                  children: [tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')), ": ", answers.Ramin === undefined ? tr('در انتظار', 'Pending') : tr('ثبت شد', 'Saved')]
                })]
              })]
            }, q.id);
          })
        }), Dom.element("button", {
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
          return Dom.element("div", {
            className: "quiz-compare-results",
            children: [Dom.element("strong", {
              children: [matched, " / ", compared, " ", tr('پاسخ یکسان', 'matching answers')]
            }), Dom.element("div", {
              className: "quiz-match-bar",
              children: Dom.element("i", {
                style: {
                  width: percent + '%'
                }
              })
            }), Dom.element("b", {
              children: [percent, "% ", tr('تطابق', 'match')]
            }), Dom.element("div", {
              className: "quiz-side-by-side",
              children: activeQuizQuestions.map(q => {
                var _data$quizResponses3;
                const ans = (_data$quizResponses3 = data.quizResponses) === null || _data$quizResponses3 === void 0 || (_data$quizResponses3 = _data$quizResponses3[quizPackId]) === null || _data$quizResponses3 === void 0 ? void 0 : _data$quizResponses3[q.id];
                if ((ans === null || ans === void 0 ? void 0 : ans.Kimia) === undefined || (ans === null || ans === void 0 ? void 0 : ans.Ramin) === undefined) return null;
                return Dom.element("div", {
                  children: [Dom.element("strong", {
                    children: language === 'fa' ? q.fa : q.en
                  }), Dom.element("span", {
                    className: "kimia-answer",
                    children: (language === 'fa' ? q.optionsFa : q.optionsEn)[ans.Kimia]
                  }), Dom.element("span", {
                    className: "ramin-answer",
                    children: (language === 'fa' ? q.optionsFa : q.optionsEn)[ans.Ramin]
                  }), ans.Kimia === ans.Ramin ? Dom.element("small", {
                    children: ["\u2661 ", tr('هم‌نظر', 'Matched')]
                  }) : Dom.element("small", {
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

Object.assign(exports, { default: Screen })
})
