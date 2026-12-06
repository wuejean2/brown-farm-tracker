(function () {
  'use strict';

  var STORAGE_KEY = 'brown_farm_stack_tracker_v1';
  var MAX_UNDO = 40;

  // --- DOM Helpers ---
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid() {
    return 'i_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function renderVisualIcon(image, fallbackEmoji, altText, sizeClass) {
    var emojiText = escapeHtml(fallbackEmoji || '📦');
    if (!image) {
      return '<span class="emoji-icon" aria-hidden="true">' + emojiText + '</span>';
    }
    return (
      '<img class="bf-icon ' + escapeHtml(sizeClass || '') + '" src="' + escapeHtml(image) + '" alt="' + escapeHtml(altText || '') + '" ' +
      'onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline\';" />' +
      '<span class="emoji-icon" style="display:none" aria-hidden="true">' + emojiText + '</span>'
    );
  }

  // --- State ---
  var defaultMachines = (window.BROWN_FARM_DATA && window.BROWN_FARM_DATA.DEFAULT_MACHINES) || [];

  var state = {
    machines: cloneDeep(defaultMachines),
    hiddenMachineIds: [],
    stacks: {}, // { [machineId]: [{ uid, productId, name, icon }] }
    excludeFeed: false,
    direction: 'ltr' // 'ltr' | 'rtl'
  };

  var uiState = {
    searchQuery: '',
    activeCategory: '全部',
    batchSize: 1,
    selectedTargetByMachine: {}, // { [machineId]: index (0-based) }
    selectedSummaryProduct: null // product name
  };

  var undoHistory = [];
  var toastTimer = null;

  // --- Persistence ---
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.machines)) {
        state.machines = mergeWithDefaultCatalog(parsed.machines);
      }
      if (parsed && Array.isArray(parsed.hiddenMachineIds)) {
        state.hiddenMachineIds = parsed.hiddenMachineIds;
      }
      if (parsed && parsed.stacks && typeof parsed.stacks === 'object') {
        state.stacks = parsed.stacks;
      }
      backfillStackImages();
      if (parsed && typeof parsed.excludeFeed === 'boolean') {
        state.excludeFeed = parsed.excludeFeed;
      }
      if (parsed && (parsed.direction === 'ltr' || parsed.direction === 'rtl')) {
        state.direction = parsed.direction;
      }
    } catch (e) {
      console.warn('無法讀取本地存檔，將使用預設狀態：', e);
    }
  }

  function mergeWithDefaultCatalog(savedMachines) {
    var byId = {};
    savedMachines.forEach(function (m) {
      if (m && m.id) byId[m.id] = m;
    });
    // 確保新增的預設設備與最新內建圖片會自動補齊，同時保留使用者自訂產品與自訂設備
    var result = [];
    defaultMachines.forEach(function (def) {
      if (byId[def.id]) {
        var existing = cloneDeep(byId[def.id]);
        existing.image = def.image || '';
        if (def.id === 'food_stall' && existing.name === '小販') {
          existing.name = def.name;
        }
        if (def.unlockLevel) {
          existing.unlockLevel = def.unlockLevel;
        }
        var defProdById = {};
        var defProdByName = {};
        (def.products || []).forEach(function (dp) {
          defProdById[dp.id] = dp;
          defProdByName[dp.name] = dp;
        });
        if (Array.isArray(existing.products)) {
          existing.products = existing.products.map(function (ep) {
            var matched = defProdById[ep.id] || defProdByName[ep.name];
            if (matched) {
              ep.image = matched.image || '';
            }
            return ep;
          });
          // 若預設清單有新增產品（例如台灣路邊攤的月餅、起司馬鈴薯），自動補齊進去
          var existingProdNames = {};
          existing.products.forEach(function (ep) {
            existingProdNames[ep.name] = true;
          });
          (def.products || []).forEach(function (dp) {
            if (!existingProdNames[dp.name]) {
              existing.products.push(cloneDeep(dp));
            }
          });
        }
        result.push(existing);
        delete byId[def.id];
      } else {
        result.push(cloneDeep(def));
      }
    });
    savedMachines.forEach(function (m) {
      if (m && m.id && byId[m.id]) {
        result.push(m);
      }
    });
    return result;
  }

  function backfillStackImages() {
    var prodImageLookup = {};
    state.machines.forEach(function (m) {
      (m.products || []).forEach(function (p) {
        if (p.image) {
          prodImageLookup[m.id + '::' + p.id] = p.image;
          prodImageLookup[m.id + '::' + p.name] = p.image;
        }
      });
    });
    Object.keys(state.stacks).forEach(function (mId) {
      var list = state.stacks[mId];
      if (!Array.isArray(list)) return;
      list.forEach(function (item) {
        if (!item.image) {
          item.image = prodImageLookup[mId + '::' + item.productId] || prodImageLookup[mId + '::' + item.name] || '';
        }
      });
    });
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('儲存失敗：瀏覽器空間不足或受限');
    }
  }

  function pushUndoSnapshot() {
    undoHistory.push({
      machines: cloneDeep(state.machines),
      hiddenMachineIds: cloneDeep(state.hiddenMachineIds),
      stacks: cloneDeep(state.stacks)
    });
    if (undoHistory.length > MAX_UNDO) {
      undoHistory.shift();
    }
    updateUndoButton();
  }

  function performUndo() {
    if (undoHistory.length === 0) return;
    var snap = undoHistory.pop();
    state.machines = snap.machines;
    state.hiddenMachineIds = snap.hiddenMachineIds;
    state.stacks = snap.stacks;
    uiState.selectedTargetByMachine = {};
    saveState();
    renderAll();
    showToast('已復原上一步操作');
  }

  function updateUndoButton() {
    var btn = $('undoBtn');
    var countEl = $('undoCount');
    btn.disabled = undoHistory.length === 0;
    countEl.textContent = undoHistory.length > 0 ? '(' + undoHistory.length + ')' : '';
  }

  function showToast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 2400);
  }

  // --- Queue & Stack Operations ---
  function getMachineStack(machineId) {
    if (!Array.isArray(state.stacks[machineId])) {
      state.stacks[machineId] = [];
    }
    return state.stacks[machineId];
  }

  function enqueueProduct(machineId, product, qty) {
    pushUndoSnapshot();
    var stack = getMachineStack(machineId);
    for (var i = 0; i < qty; i++) {
      stack.push({
        uid: uid(),
        productId: product.id,
        name: product.name,
        icon: product.icon || '📦',
        image: product.image || ''
      });
    }
    saveState();
    renderAll();
  }

  function collectFromFront(machineId, count) {
    var stack = getMachineStack(machineId);
    if (stack.length === 0) return;
    var actualCount = Math.min(count, stack.length);
    pushUndoSnapshot();
    var removed = stack.splice(0, actualCount);
    delete uiState.selectedTargetByMachine[machineId];
    saveState();
    renderAll();
    if (actualCount === 1) {
      showToast('已收進倉庫：' + removed[0].icon + ' ' + removed[0].name);
    } else {
      showToast('已依序收進倉庫共 ' + actualCount + ' 個產品');
    }
  }

  function removeStackItemAt(machineId, index) {
    var stack = getMachineStack(machineId);
    if (index < 0 || index >= stack.length) return;
    pushUndoSnapshot();
    stack.splice(index, 1);
    delete uiState.selectedTargetByMachine[machineId];
    saveState();
    renderAll();
  }

  function moveStackItem(machineId, index, delta) {
    var stack = getMachineStack(machineId);
    var targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= stack.length) return;
    pushUndoSnapshot();
    var tmp = stack[index];
    stack[index] = stack[targetIndex];
    stack[targetIndex] = tmp;
    if (uiState.selectedTargetByMachine[machineId] === index) {
      uiState.selectedTargetByMachine[machineId] = targetIndex;
    }
    saveState();
    renderAll();
  }

  function clearMachineStack(machineId, machineName) {
    var stack = getMachineStack(machineId);
    if (stack.length === 0) return;
    pushUndoSnapshot();
    state.stacks[machineId] = [];
    delete uiState.selectedTargetByMachine[machineId];
    saveState();
    renderAll();
    showToast('已清空「' + machineName + '」的堆疊紀錄');
  }

  // --- Calculations & Aggregations ---
  function isMachineHidden(machineId) {
    return state.hiddenMachineIds.indexOf(machineId) !== -1;
  }

  function computeGlobalStats() {
    var totalItems = 0;
    var activeMachines = 0;
    var enabledMachines = 0;
    var byProduct = {}; // { [name]: { name, icon, total, locations: [{ machine, positions: [1-based...] }] } }

    state.machines.forEach(function (machine) {
      var hidden = isMachineHidden(machine.id);
      if (!hidden) enabledMachines++;
      if (state.excludeFeed && machine.id === 'feed_maker') return;

      var stack = getMachineStack(machine.id);
      if (stack.length > 0) {
        activeMachines++;
        totalItems += stack.length;

        var perMachinePositions = {};
        stack.forEach(function (item, idx) {
          if (!byProduct[item.name]) {
            byProduct[item.name] = {
              name: item.name,
              icon: item.icon || '📦',
              image: item.image || '',
              total: 0,
              locations: []
            };
          } else if (!byProduct[item.name].image && item.image) {
            byProduct[item.name].image = item.image;
          }
          byProduct[item.name].total++;
          if (!perMachinePositions[item.name]) {
            perMachinePositions[item.name] = [];
          }
          perMachinePositions[item.name].push(idx + 1);
        });

        Object.keys(perMachinePositions).forEach(function (pName) {
          byProduct[pName].locations.push({
            machine: machine,
            positions: perMachinePositions[pName],
            stack: stack
          });
        });
      }
    });

    var sortedProducts = Object.keys(byProduct)
      .map(function (k) { return byProduct[k]; })
      .sort(function (a, b) {
        return b.total - a.total || a.name.localeCompare(b.name, 'zh-Hant');
      });

    return {
      totalItems: totalItems,
      activeMachines: activeMachines,
      enabledMachines: enabledMachines,
      products: sortedProducts
    };
  }

  function summarizePrecedingItems(stack, targetIndex) {
    var counts = {};
    var order = [];
    for (var i = 0; i < targetIndex; i++) {
      var item = stack[i];
      if (!counts[item.name]) {
        counts[item.name] = { name: item.name, icon: item.icon, image: item.image || '', count: 0 };
        order.push(counts[item.name]);
      }
      counts[item.name].count++;
    }
    return order;
  }

  // --- Rendering ---
  function renderAll() {
    updateUndoButton();
    var stats = computeGlobalStats();
    renderDashboard(stats);
    renderCategoryTabs();
    renderMachinesGrid();
  }

  function renderDashboard(stats) {
    $('totalItemsCount').textContent = stats.totalItems;
    $('totalItemsHint').textContent = state.excludeFeed
      ? '已排除飼料製造機（糧倉類）'
      : '含所有設備外未收進倉庫的產品';
    $('activeMachinesCount').textContent = stats.activeMachines;
    $('enabledMachinesHint').textContent = '目前已顯示 ' + stats.enabledMachines + ' / ' + state.machines.length + ' 台設備';
    $('distinctProductsCount').textContent = stats.products.length;
    $('excludeFeedCheckbox').checked = state.excludeFeed;

    var summaryList = $('globalSummaryList');
    if (stats.products.length === 0) {
      summaryList.innerHTML =
        '<div class="empty-inline">目前尚未記錄任何堆在設備外的產品，請在下方點擊各設備的產品按鈕開始新增。</div>';
      uiState.selectedSummaryProduct = null;
      $('retrievalGuideBox').classList.add('hidden');
      return;
    }

    var stillExists = stats.products.some(function (p) {
      return p.name === uiState.selectedSummaryProduct;
    });
    if (!stillExists) {
      uiState.selectedSummaryProduct = null;
    }

    summaryList.innerHTML = stats.products
      .map(function (p) {
        var posSummary = p.locations
          .map(function (loc) {
            return escapeHtml(loc.machine.name) + ' #' + loc.positions.join(',#');
          })
          .join('｜');
        var isActive = uiState.selectedSummaryProduct === p.name;
        return (
          '<button type="button" class="summary-pill' + (isActive ? ' active' : '') + '" data-summary-product="' + escapeHtml(p.name) + '">' +
            renderVisualIcon(p.image, p.icon, p.name, 'bf-icon-summary') +
            '<strong>' + escapeHtml(p.name) + '</strong>' +
            '<span class="summary-pill-qty">×' + p.total + '</span>' +
            '<span class="summary-pill-pos">' + posSummary + '</span>' +
          '</button>'
        );
      })
      .join('');

    renderRetrievalGuide(stats);
  }

  function renderRetrievalGuide(stats) {
    var box = $('retrievalGuideBox');
    if (!uiState.selectedSummaryProduct) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }

    var product = stats.products.find(function (p) {
      return p.name === uiState.selectedSummaryProduct;
    });
    if (!product) {
      box.classList.add('hidden');
      return;
    }

    var lines = product.locations.map(function (loc) {
      var firstPos = loc.positions[0]; // 1-based
      var preceding = summarizePrecedingItems(loc.stack, firstPos - 1);
      var precedingText =
        preceding.length === 0
          ? '就在最前面 <strong>#1</strong>，可直接收進倉庫！（需 <strong>1 格</strong>倉庫空間）'
          : '最淺位於 <strong>#' + firstPos + '</strong>，需先連帶收進前面的 ' +
            preceding.map(function (x) { return escapeHtml(x.icon + x.name) + '×' + x.count; }).join('、') +
            '，共需預留 <strong>' + firstPos + ' 格</strong>倉庫空間。';

      return (
        '<li>' +
          '<strong>' + renderVisualIcon(loc.machine.image, loc.machine.icon, loc.machine.name, 'bf-icon-summary') + ' ' + escapeHtml(loc.machine.name) + '</strong>' +
          '（共 ' + loc.positions.length + ' 個，順位：#' + loc.positions.join('、#') + '）— ' +
          precedingText +
        '</li>'
      );
    });

    box.innerHTML =
      '<div class="retrieval-guide-head">' +
        '<span>🧭 「' + renderVisualIcon(product.image, product.icon, product.name, 'bf-icon-summary') + ' ' + escapeHtml(product.name) + '」提取順序與倉庫空間試算（總計 ' + product.total + ' 個）</span>' +
        '<button type="button" class="btn btn-xs btn-outline" id="closeGuideBtn">關閉</button>' +
      '</div>' +
      '<ul class="retrieval-guide-list">' + lines.join('') + '</ul>';
    box.classList.remove('hidden');

    var closeBtn = $('closeGuideBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        uiState.selectedSummaryProduct = null;
        renderDashboard(computeGlobalStats());
      });
    }
  }

  function renderCategoryTabs() {
    var cats = ['全部', '僅看有堆貨'];
    var seen = { '全部': true, '僅看有堆貨': true };
    state.machines.forEach(function (m) {
      if (isMachineHidden(m.id)) return;
      var c = m.category || '自訂設備';
      if (!seen[c]) {
        seen[c] = true;
        cats.push(c);
      }
    });

    if (!seen[uiState.activeCategory]) {
      uiState.activeCategory = '全部';
    }

    $('categoryTabs').innerHTML = cats
      .map(function (cat) {
        var active = uiState.activeCategory === cat;
        return (
          '<button type="button" class="cat-tab' + (active ? ' active' : '') + '" data-category="' + escapeHtml(cat) + '">' +
            escapeHtml(cat) +
          '</button>'
        );
      })
      .join('');
  }

  function machineMatchesFilter(machine) {
    if (isMachineHidden(machine.id)) return false;

    var stack = getMachineStack(machine.id);
    if (uiState.activeCategory === '僅看有堆貨') {
      if (stack.length === 0) return false;
    } else if (uiState.activeCategory !== '全部') {
      if ((machine.category || '自訂設備') !== uiState.activeCategory) return false;
    }

    var q = uiState.searchQuery.trim().toLowerCase();
    if (!q) return true;

    if (machine.name.toLowerCase().indexOf(q) !== -1) return true;
    if (machine.products.some(function (p) { return p.name.toLowerCase().indexOf(q) !== -1; })) return true;
    if (stack.some(function (item) { return item.name.toLowerCase().indexOf(q) !== -1; })) return true;
    return false;
  }

  function renderMachinesGrid() {
    var grid = $('machinesGrid');
    var filtered = state.machines.filter(machineMatchesFilter);

    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="empty-state-card">' +
          '<p>找不到符合條件的生產設備。</p>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="resetFilterBtn">清除篩選條件</button>' +
        '</div>';
      var resetBtn = $('resetFilterBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          uiState.searchQuery = '';
          uiState.activeCategory = '全部';
          $('searchInput').value = '';
          renderAll();
        });
      }
      return;
    }

    var dirLabel = state.direction === 'ltr' ? '#1 最先收進倉庫 (左 → 右)' : '#1 最先收進倉庫 (右 → 左)';
    $('toggleDirectionBtn').textContent =
      state.direction === 'ltr' ? '順序方向：#1 在左 →' : '順序方向：← #1 在右';

    grid.innerHTML = filtered
      .map(function (machine) {
        var stack = getMachineStack(machine.id);
        var selectedIdx = uiState.selectedTargetByMachine[machine.id];
        if (typeof selectedIdx !== 'number' || selectedIdx >= stack.length) {
          selectedIdx = null;
        }

        // 統計此台機器內各產品數量
        var countsInMachine = {};
        stack.forEach(function (item) {
          countsInMachine[item.name] = (countsInMachine[item.name] || 0) + 1;
        });

        var queueHtml = '';
        if (stack.length === 0) {
          queueHtml = '<div class="queue-empty">目前沒有產品堆在機器外面</div>';
        } else {
          queueHtml = stack
            .map(function (item, idx) {
              var classes = ['queue-item'];
              if (idx === 0) classes.push('is-front');
              if (selectedIdx !== null && idx < selectedIdx) classes.push('is-preview-collect');
              if (selectedIdx !== null && idx === selectedIdx) classes.push('is-preview-target');

              return (
                '<div class="' + classes.join(' ') + '" data-action="select-target" data-machine-id="' + escapeHtml(machine.id) + '" data-index="' + idx + '" title="點擊試算收到此項為止所需的倉庫空間">' +
                  '<span class="queue-order">#' + (idx + 1) + '</span>' +
                  renderVisualIcon(item.image, item.icon, item.name, 'bf-icon-queue') +
                  '<span>' + escapeHtml(item.name) + '</span>' +
                  '<span class="queue-item-controls">' +
                    (idx > 0
                      ? '<button type="button" class="mini-icon-btn" data-action="move-prev" data-machine-id="' + escapeHtml(machine.id) + '" data-index="' + idx + '" title="往前移（提早收）">◀</button>'
                      : '') +
                    (idx < stack.length - 1
                      ? '<button type="button" class="mini-icon-btn" data-action="move-next" data-machine-id="' + escapeHtml(machine.id) + '" data-index="' + idx + '" title="往後移（較晚收）">▶</button>'
                      : '') +
                    '<button type="button" class="mini-icon-btn del" data-action="remove-item" data-machine-id="' + escapeHtml(machine.id) + '" data-index="' + idx + '" title="刪除此筆">✕</button>' +
                  '</span>' +
                '</div>'
              );
            })
            .join('');
        }

        var previewBannerHtml = '';
        if (selectedIdx !== null && stack[selectedIdx]) {
          var targetItem = stack[selectedIdx];
          var neededCount = selectedIdx + 1;
          var preceding = summarizePrecedingItems(stack, selectedIdx);
          var detailStr =
            preceding.length === 0
              ? '此項就在最前面 <strong>#1</strong>，可直接單獨收進倉庫！'
              : '前面擋住 <strong>' + selectedIdx + '</strong> 個產品（' +
                preceding.map(function (x) { return escapeHtml(x.icon + x.name) + '×' + x.count; }).join('、') +
                '），共需預留 <strong>' + neededCount + ' 格</strong>倉庫空間。';

          previewBannerHtml =
            '<div class="preview-banner">' +
              '<div>🎯 要拿到 <strong>#' + neededCount + ' ' + escapeHtml(targetItem.icon + ' ' + targetItem.name) + '</strong>：' + detailStr + '</div>' +
              '<div class="preview-banner-actions">' +
                '<button type="button" class="btn btn-green btn-xs" data-action="collect-to-target" data-machine-id="' + escapeHtml(machine.id) + '" data-count="' + neededCount + '">📥 收進倉庫到 #' + neededCount + '（共 ' + neededCount + ' 個）</button>' +
                '<button type="button" class="btn btn-outline btn-xs" data-action="clear-target" data-machine-id="' + escapeHtml(machine.id) + '">取消選取</button>' +
              '</div>' +
            '</div>';
        }

        var productsHtml = machine.products
          .map(function (p) {
            var c = countsInMachine[p.name] || 0;
            return (
              '<button type="button" class="product-btn" data-action="enqueue" data-machine-id="' + escapeHtml(machine.id) + '" data-product-id="' + escapeHtml(p.id) + '">' +
                renderVisualIcon(p.image, p.icon, p.name, 'bf-icon-product') +
                '<span>' + escapeHtml(p.name) + '</span>' +
                (c > 0 ? '<span class="product-btn-count">' + c + '</span>' : '') +
              '</button>'
            );
          })
          .join('');

        return (
          '<article class="machine-card' + (stack.length > 0 ? ' has-items' : '') + '">' +
            '<div class="machine-head">' +
              '<div class="machine-title-group">' +
                '<div class="machine-icon" style="border-color:' + escapeHtml(machine.color || '#d8c2a1') + ';">' +
                  renderVisualIcon(machine.image, machine.icon || '🏪', machine.name, 'bf-icon-machine') +
                '</div>' +
                '<div>' +
                  '<h3 class="machine-name">' + escapeHtml(machine.name) + '</h3>' +
                  '<div class="machine-meta">' +
                    '<span>Lv.' + (machine.unlockLevel || 1) + '</span>' +
                    '<span>•</span>' +
                    '<span>' + escapeHtml(machine.category || '自訂設備') + '</span>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="machine-head-right">' +
                '<span class="stack-count-badge' + (stack.length > 0 ? ' non-empty' : '') + '">堆疊 ' + stack.length + ' 個</span>' +
              '</div>' +
            '</div>' +

            '<div class="machine-body">' +
              '<div class="queue-section">' +
                '<div class="queue-section-head">' +
                  '<span>' + dirLabel + '</span>' +
                  (stack.length > 0 ? '<span>點項目可試算拿取格數</span>' : '') +
                '</div>' +
                '<div class="queue-track' + (state.direction === 'rtl' ? ' rtl-visual' : '') + '">' +
                  queueHtml +
                '</div>' +
                previewBannerHtml +
              '</div>' +

              '<div class="queue-actions">' +
                '<button type="button" class="btn btn-green btn-sm" data-action="collect-one" data-machine-id="' + escapeHtml(machine.id) + '"' + (stack.length === 0 ? ' disabled' : '') + '>' +
                  '📥 收進倉庫 1 個 (#1)' +
                '</button>' +
                '<button type="button" class="btn btn-danger-outline btn-xs" data-action="clear-machine" data-machine-id="' + escapeHtml(machine.id) + '"' + (stack.length === 0 ? ' disabled' : '') + '>' +
                  '🗑️ 清空此設備' +
                '</button>' +
              '</div>' +

              '<div>' +
                '<div class="product-adder-label">' +
                  '<span>點擊產品加入排隊尾端（每次 +' + uiState.batchSize + '）</span>' +
                '</div>' +
                '<div class="products-grid">' +
                  productsHtml +
                  '<button type="button" class="product-btn product-btn-add-custom" data-action="open-add-product" data-machine-id="' + escapeHtml(machine.id) + '">＋ 新增產品</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  // --- Modals ---
  function openModal(modalId) {
    $(modalId).classList.remove('hidden');
  }

  function closeModal(modalId) {
    $(modalId).classList.add('hidden');
  }

  function renderManageModalList() {
    var container = $('manageMachinesList');
    container.innerHTML = state.machines
      .map(function (m) {
        var checked = !isMachineHidden(m.id);
        var stackCount = getMachineStack(m.id).length;
        return (
          '<div class="manage-machine-row">' +
            '<label>' +
              '<input type="checkbox" data-toggle-machine="' + escapeHtml(m.id) + '"' + (checked ? ' checked' : '') + ' />' +
              renderVisualIcon(m.image, m.icon, m.name, 'bf-icon-manage') +
              '<span>' + escapeHtml(m.name) + '</span>' +
            '</label>' +
            '<span class="badge-muted">' + (stackCount > 0 ? stackCount + '個' : 'Lv.' + (m.unlockLevel || 1)) + '</span>' +
          '</div>'
        );
      })
      .join('');
  }

  function buildTextReport() {
    var stats = computeGlobalStats();
    var lines = [];
    var nowStr = new Date().toLocaleString('zh-TW', { hour12: false });
    lines.push('【熊大農場・機器外地儲盤點清單】');
    lines.push('盤點時間：' + nowStr);
    lines.push('未收進倉庫總數：' + stats.totalItems + ' 個（共 ' + stats.activeMachines + ' 台設備有堆貨）');
    lines.push('');

    if (stats.products.length === 0) {
      lines.push('目前所有生產設備外皆無未收取的產品。');
      return lines.join('\n');
    }

    lines.push('--- 產品數量總計 ---');
    stats.products.forEach(function (p) {
      lines.push('• ' + p.icon + ' ' + p.name + ' ×' + p.total);
    });

    lines.push('');
    lines.push('--- 各設備堆疊順序（#1 為最先收進倉庫）---');
    state.machines.forEach(function (m) {
      if (state.excludeFeed && m.id === 'feed_maker') return;
      var stack = getMachineStack(m.id);
      if (stack.length === 0) return;

      var perCounts = {};
      stack.forEach(function (item) {
        perCounts[item.name] = (perCounts[item.name] || 0) + 1;
      });
      var countSummary = Object.keys(perCounts)
        .map(function (k) { return k + '×' + perCounts[k]; })
        .join('、');

      var seq = stack
        .map(function (item, idx) {
          return '#' + (idx + 1) + ' ' + item.name;
        })
        .join(' → ');

      lines.push('[' + m.icon + ' ' + m.name + '] 共 ' + stack.length + ' 個（' + countSummary + '）');
      lines.push('  順序：' + seq);
    });

    return lines.join('\n');
  }

  function openExportModal() {
    $('textReportArea').value = buildTextReport();
    $('jsonBackupArea').value = JSON.stringify(state, null, 2);
    openModal('exportModal');
  }

  function copyTextToClipboard(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(okMsg); },
        function () { fallbackCopy(text, okMsg); }
      );
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(okMsg);
    } catch (e) {
      showToast('請手動全選並複製文字內容');
    }
    document.body.removeChild(ta);
  }

  // --- Event Wiring ---
  function bindEvents() {
    $('undoBtn').addEventListener('click', performUndo);

    $('excludeFeedCheckbox').addEventListener('change', function (e) {
      state.excludeFeed = e.target.checked;
      saveState();
      renderAll();
    });

    $('searchInput').addEventListener('input', function (e) {
      uiState.searchQuery = e.target.value;
      renderMachinesGrid();
    });

    $('toggleDirectionBtn').addEventListener('click', function () {
      state.direction = state.direction === 'ltr' ? 'rtl' : 'ltr';
      saveState();
      renderMachinesGrid();
    });

    document.querySelectorAll('.batch-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.batch-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        uiState.batchSize = parseInt(btn.getAttribute('data-batch'), 10) || 1;
        renderMachinesGrid();
      });
    });

    $('categoryTabs').addEventListener('click', function (e) {
      var tab = e.target.closest('[data-category]');
      if (!tab) return;
      uiState.activeCategory = tab.getAttribute('data-category');
      renderCategoryTabs();
      renderMachinesGrid();
    });

    $('globalSummaryList').addEventListener('click', function (e) {
      var pill = e.target.closest('[data-summary-product]');
      if (!pill) return;
      var pName = pill.getAttribute('data-summary-product');
      uiState.selectedSummaryProduct = uiState.selectedSummaryProduct === pName ? null : pName;
      renderDashboard(computeGlobalStats());
    });

    // Event delegation on machines grid
    $('machinesGrid').addEventListener('click', function (e) {
      var actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      var action = actionEl.getAttribute('data-action');
      var machineId = actionEl.getAttribute('data-machine-id');

      if (action === 'enqueue') {
        var productId = actionEl.getAttribute('data-product-id');
        var machine = state.machines.find(function (m) { return m.id === machineId; });
        if (!machine) return;
        var product = machine.products.find(function (p) { return p.id === productId; });
        if (!product) return;
        enqueueProduct(machineId, product, uiState.batchSize);
        return;
      }

      if (action === 'collect-one') {
        collectFromFront(machineId, 1);
        return;
      }

      if (action === 'collect-to-target') {
        var count = parseInt(actionEl.getAttribute('data-count'), 10) || 1;
        collectFromFront(machineId, count);
        return;
      }

      if (action === 'clear-target') {
        delete uiState.selectedTargetByMachine[machineId];
        renderMachinesGrid();
        return;
      }

      if (action === 'clear-machine') {
        var m = state.machines.find(function (x) { return x.id === machineId; });
        if (!m) return;
        if (window.confirm('確定要清空「' + m.name + '」的所有堆疊紀錄嗎？（可按上方復原鍵救回）')) {
          clearMachineStack(machineId, m.name);
        }
        return;
      }

      if (action === 'move-prev') {
        e.stopPropagation();
        moveStackItem(machineId, parseInt(actionEl.getAttribute('data-index'), 10), -1);
        return;
      }

      if (action === 'move-next') {
        e.stopPropagation();
        moveStackItem(machineId, parseInt(actionEl.getAttribute('data-index'), 10), 1);
        return;
      }

      if (action === 'remove-item') {
        e.stopPropagation();
        removeStackItemAt(machineId, parseInt(actionEl.getAttribute('data-index'), 10));
        return;
      }

      if (action === 'select-target') {
        var idx = parseInt(actionEl.getAttribute('data-index'), 10);
        if (uiState.selectedTargetByMachine[machineId] === idx) {
          delete uiState.selectedTargetByMachine[machineId];
        } else {
          uiState.selectedTargetByMachine[machineId] = idx;
        }
        renderMachinesGrid();
        return;
      }

      if (action === 'open-add-product') {
        var targetM = state.machines.find(function (x) { return x.id === machineId; });
        $('targetMachineId').value = machineId;
        $('addProductModalTitle').textContent = '➕ 新增產品至「' + (targetM ? targetM.name : '') + '」';
        $('newProductIcon').value = '🍽️';
        $('newProductName').value = '';
        var fileEl = $('newProductImageFile');
        if (fileEl) fileEl.value = '';
        openModal('addProductModal');
        $('newProductName').focus();
      }
    });

    // Manage Modal
    $('manageMachinesBtn').addEventListener('click', function () {
      renderManageModalList();
      openModal('manageModal');
    });

    $('manageMachinesList').addEventListener('change', function (e) {
      var cb = e.target.closest('[data-toggle-machine]');
      if (!cb) return;
      var mId = cb.getAttribute('data-toggle-machine');
      pushUndoSnapshot();
      if (cb.checked) {
        state.hiddenMachineIds = state.hiddenMachineIds.filter(function (id) { return id !== mId; });
      } else {
        if (state.hiddenMachineIds.indexOf(mId) === -1) {
          state.hiddenMachineIds.push(mId);
        }
      }
      saveState();
      renderAll();
    });

    $('showAllMachinesBtn').addEventListener('click', function () {
      pushUndoSnapshot();
      state.hiddenMachineIds = [];
      saveState();
      renderManageModalList();
      renderAll();
      showToast('已顯示全部設備');
    });

    $('hideEmptyMachinesBtn').addEventListener('click', function () {
      pushUndoSnapshot();
      state.hiddenMachineIds = state.machines
        .filter(function (m) { return getMachineStack(m.id).length === 0; })
        .map(function (m) { return m.id; });
      saveState();
      renderManageModalList();
      renderAll();
      showToast('已隱藏目前無堆貨的設備');
    });

    $('resetDefaultsBtn').addEventListener('click', function () {
      if (!window.confirm('確定要重設所有設備清單與清空所有堆疊資料嗎？（可立即按復原）')) return;
      pushUndoSnapshot();
      state.machines = cloneDeep(defaultMachines);
      state.hiddenMachineIds = [];
      state.stacks = {};
      saveState();
      renderManageModalList();
      renderAll();
      showToast('已重設為預設資料');
    });

    $('addMachineForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('newMachineName').value.trim();
      if (!name) return;
      var icon = $('newMachineIcon').value.trim() || '🏪';
      var level = parseInt($('newMachineLevel').value, 10) || 1;
      var rawProducts = $('newMachineProducts').value.trim();
      var products = rawProducts
        ? rawProducts
            .split(/[,，、]/)
            .map(function (s) { return s.trim(); })
            .filter(Boolean)
            .map(function (pName) {
              return { id: uid(), name: pName, icon: '📦' };
            })
        : [];

      pushUndoSnapshot();
      state.machines.push({
        id: 'custom_' + uid(),
        name: name,
        unlockLevel: level,
        icon: icon,
        category: '自訂設備',
        color: '#d97706',
        products: products
      });
      saveState();
      $('newMachineName').value = '';
      $('newMachineProducts').value = '';
      renderManageModalList();
      renderAll();
      showToast('已新增自訂設備「' + name + '」');
    });

    // Add Product Modal
    function finalizeAddProduct(machine, name, icon, imageDataUrl) {
      pushUndoSnapshot();
      machine.products.push({
        id: 'p_' + uid(),
        name: name,
        icon: icon,
        image: imageDataUrl || ''
      });
      saveState();
      closeModal('addProductModal');
      renderAll();
      showToast('已將「' + name + '」加入 ' + machine.name);
    }

    $('addProductForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var mId = $('targetMachineId').value;
      var name = $('newProductName').value.trim();
      var icon = $('newProductIcon').value.trim() || '🍽️';
      if (!name) return;
      var machine = state.machines.find(function (m) { return m.id === mId; });
      if (!machine) return;

      var fileInput = $('newProductImageFile');
      var file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) {
        finalizeAddProduct(machine, name, icon, '');
        return;
      }

      var reader = new FileReader();
      reader.onload = function (ev) {
        finalizeAddProduct(machine, name, icon, ev.target.result || '');
      };
      reader.readAsDataURL(file);
    });

    // Export / Import Modal
    $('exportImportBtn').addEventListener('click', openExportModal);

    $('copyTextReportBtn').addEventListener('click', function () {
      copyTextToClipboard($('textReportArea').value, '已複製純文字盤點報告');
    });

    $('copyJsonBtn').addEventListener('click', function () {
      copyTextToClipboard($('jsonBackupArea').value, '已複製 JSON 備份內容');
    });

    $('downloadJsonBtn').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'brown-farm-stacks-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('已下載 JSON 備份檔');
    });

    function applyImportedJson(rawText) {
      try {
        var parsed = JSON.parse(rawText);
        if (!parsed || !Array.isArray(parsed.machines) || typeof parsed.stacks !== 'object') {
          showToast('JSON 格式不正確，請確認內容完整');
          return;
        }
        pushUndoSnapshot();
        state.machines = mergeWithDefaultCatalog(parsed.machines);
        state.hiddenMachineIds = Array.isArray(parsed.hiddenMachineIds) ? parsed.hiddenMachineIds : [];
        state.stacks = parsed.stacks || {};
        backfillStackImages();
        state.excludeFeed = Boolean(parsed.excludeFeed);
        if (parsed.direction === 'ltr' || parsed.direction === 'rtl') {
          state.direction = parsed.direction;
        }
        saveState();
        closeModal('exportModal');
        renderAll();
        showToast('已成功匯入還原紀錄！');
      } catch (e) {
        showToast('解析 JSON 失敗：' + e.message);
      }
    }

    $('importJsonBtn').addEventListener('click', function () {
      var text = $('jsonBackupArea').value.trim();
      if (!text) {
        showToast('請先貼上 JSON 備份內容');
        return;
      }
      applyImportedJson(text);
    });

    $('importFileInput').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        applyImportedJson(ev.target.result);
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Generic modal close triggers
    document.querySelectorAll('[data-close-modal]').forEach(function (el) {
      el.addEventListener('click', function () {
        closeModal(el.getAttribute('data-close-modal'));
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        ['manageModal', 'addProductModal', 'exportModal'].forEach(closeModal);
      }
    });
  }

  // --- Init ---
  loadState();
  bindEvents();
  renderAll();
})();
