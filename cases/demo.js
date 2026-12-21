// Self-contained examples. Only fixed sample records and numeric choices enter the templates.
(() => {
  const root = document.querySelector('[data-demo]');
  const board = root.querySelector('.demo-board');
  const feedback = root.querySelector('.demo-feedback');
  const reset = root.querySelector('[data-action="reset"]');
  const fmt = value => value.toLocaleString('ja-JP');
  const badge = (text, warn = false) => `<span class="flag${warn ? ' hold' : ''}">${text}</span>`;
  const metrics = items => '<dl class="metrics">' + items.map(([k,v]) =>
    `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') + '</dl>';
  const button = (action, title, disabled = false) =>
    `<button type="button" data-action="${action}" ${disabled ? 'disabled' : ''}>${title}</button>`;
  const field = (id, label, options, value) =>
    `<label>${label}<select id="${id}">${options.map(([n,t]) =>
      `<option value="${n}" ${value === n ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const table = (head, rows) => `<table><thead><tr>${head.map(h =>
    `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row =>
    '<tr>' + row.map((v,i) => i ? `<td data-label="${head[i]}">${v}</td>` :
      `<th scope="row">${v}</th>`).join('') + '</tr>').join('')}</tbody></table>`;

  function inventory() {
    const products = ['マグ・白','マグ・紺','ギフト箱'];
    const stock = [18, 9, 16];
    const orders = [[12,0,6],[8,4,8],[2,3,4]];
    const shipped = new Set();
    const log = [];
    let ready, shortage;
    function render() {
      const free = [...stock];
      ready = [];
      // Reserve each line, even on partially filled orders. Only ship complete orders.
      const rows = orders.map((order,i) => {
        const gaps = [];
        if (!shipped.has(i)) order.forEach((qty,j) => {
          const available = Math.max(0, free[j]);
          if (qty > available) gaps.push(products[j] + ' ' + (qty - available) + '個');
          free[j] -= qty;
        });
        if (!gaps.length && !shipped.has(i)) ready.push(i);
        return ['注文 #' + (301+i), ...order.map(n => n + '個'),
          shipped.has(i) ? badge('出荷済み') : gaps.length ?
          badge('入荷待ち',true)+'<small>不足：'+gaps.join('、')+'</small>' : badge('出荷可能')];
      });
      shortage = free.map(n => Math.max(0,-n));
      const missing = shortage.flatMap((n,i) => n ? [products[i]+' '+n+'個'] : []);
      const totals = products.map((name,j) => [name, '棚 '+stock[j]+'個 ／ 空き '+Math.max(0,free[j])+'個']);
      board.innerHTML = metrics(totals) +
        '<h3>受注台帳 <small>空き ＝ 棚の数 − 取り置き分</small></h3>' +
        table(['受付順',...products,'倉庫の作業'],rows) +
        `<div class="decision"><div><b>仕入れ担当へ</b><p>${missing.length ? '補充が必要：'+missing.join('、') : '不足はありません。'}</p></div>
        ${button('receive','不足分を入荷',!missing.length)}
        ${button('ship','出荷可能な'+ready.length+'件を出荷',!ready.length)}</div>` +
        (log.length ? '<h3>入出庫履歴</h3><ol class="history">'+log.map(x=>'<li>'+x+'</li>').join('')+'</ol>' : '');
    }
    render();
    return action => {
      if (action === 'ship' && ready.length) {
        ready.forEach(i => {
          shipped.add(i);
          orders[i].forEach((qty,j) => stock[j] -= qty);
          log.push('出荷 #'+(301+i)+'　'+products.map((name,j)=>name+' −'+orders[i][j]).join(' ／ '));
        });
      } else if (action === 'receive' && shortage.some(Boolean)) {
        shortage.forEach((n,j) => {
          if (!n) return;
          stock[j] += n;
          log.push('入荷　'+products[j]+' ＋'+n);
        });
      } else return;
      render();
      return shipped.size === orders.length ? '全3件の出荷が完了しました。履歴と棚の数が更新されました。' :
        `出荷済み ${shipped.size}件 ／ 出荷可能 ${ready.length}件 ／ 入荷待ち ${orders.length-shipped.size-ready.length}件`;
    };
  }

  function reservation() {
    const staff = ['田中','佐藤'];
    const time = n => Math.floor(n / 60)+':'+String(n % 60).padStart(2,'0');
    // Minutes from midnight, half-open intervals including cleanup.
    const existing = [[720,780],[600,660]];
    let duration = 30, phone = false, booking = null, message = '';
    const describe = b => `${time(b.start)}〜${time(b.start+b.duration)}（担当：${staff[b.person]}）`;
    const conflicts = (start,end,block) => start < block[1] && end > block[0];
    function render() {
      const phoneBlock = [660,720];
      const phoneBusy = booking && booking.person === 0 &&
        conflicts(booking.start,booking.start+booking.duration+15,phoneBlock);
      const slots = [600,630,660,690,720,750,780];
      const rows = staff.map((name,i) => [name,...slots.map(start => {
        const end = start + duration + 15;
        const current = booking && booking.person === i && booking.start === start && booking.duration === duration;
        if (current) return '<span class="chosen" tabindex="-1">予約中</span>';
        if (end > 840 || conflicts(start,end,existing[i])) return '<span aria-label="予約不可">×</span>';
        if (phone && i === 0 && conflicts(start,end,phoneBlock)) return '<span class="blocked">電話</span>';
        return button('book-'+i+'-'+start,`<span class="slot-name">${name} ${time(start)}</span>○`);
      })]);
      board.innerHTML = `<div class="demo-tools">
        ${field('duration','コース',[[30,'30分'],[60,'60分']],duration)}
        <div><b>田中　11:00〜12:00</b><p>${phone ? '電話予約あり（片付け含む）' : '電話予約なし'}</p></div>
        ${button('phone',phone ? '電話予約を取り消す' : '電話予約を入れる',!phone && phoneBusy)}
        </div>
        <h3>${booking?'変更先':'希望枠'}を選択 <small>各コースの後に片付け15分</small></h3>
        <p>受付時間 10:00〜14:00 ／ 田中は12〜13時、佐藤は10〜11時に予定あり。</p>
        <div class="schedule">${table(['担当',...slots.map(time)],rows)}</div>
        <p class="slot-key">○ 選択可　× 予定あり・時間外　電話：電話予約と重複</p>
        <div class="decision"><div><b>LINEの通知例</b><p>${message || '○を選ぶと予約が確定し、確認文がここに表示されます。'}</p>
        ${booking ? '<p>次の受付は '+time(booking.start+booking.duration+15)+' 以降（片付け込み・空き枠に限る）</p>' : ''}
        ${!phone && phoneBusy ? '<p>田中の電話受付はネット予約と重なるため停止中です。</p>' : ''}</div>
        ${booking ? button('cancel','ネット予約を取り消す') : ''}</div>`;
    }
    render();
    return action => {
      if (action === 'duration') {
        duration = Number(board.querySelector('#duration').value);
        render();
        return duration+'分コースの候補を更新しました。'+(booking?'変更先を選ぶまで元の予約を保持します。':'');
      }
      if (action === 'phone') {
        phone = !phone;
        render();
        return phone ? '電話の予定と重なるネット受付を停止しました。' : '電話予約を取り消し、空き枠を再計算しました。';
      }
      if (action === 'cancel') {
        message = describe(booking)+' のご予約を取り消しました。';
        booking = null;
      } else if (action.startsWith('book-')) {
        const [,person,start] = action.split('-').map(Number);
        const previous = booking;
        booking = {person,start,duration};
        message = previous ? describe(previous)+' から '+describe(booking)+' に変更しました。' :
          describe(booking)+' でご予約を承りました。';
      }
      render();
      return '予約表と通知例を更新しました。';
    };
  }

  function commerce() {
    // Fixed illustrative SKUs: label, localized title, cost JPY, price KRW, available stock.
    const goods = [
      ['M-01','白磁マグ','백자 머그',1200,29000,8],
      ['T-02','リネンバッグ','리넨 가방',2400,38900,5],
      ['C-03','木製トレー','나무 트레이',1800,34000,0],
      ['P-04','ペンケース','필통',850,15900,12]
    ];
    let rate = 9.5, shipping = 500, fee = 10, approved = [];
    const adjusted = new Set();
    function render() {
      approved = [];
      const rows = goods.map(([sku,jp,kr,cost,base,qty],i) => {
        const landed = Math.round((cost + shipping)*rate);
        const target = Math.ceil(landed / (100 - fee - 15)) * 100;
        const price = adjusted.has(i) ? Math.max(base,target) : base;
        const profit = price - landed - Math.round(price*fee/100);
        const margin = profit/price;
        const ok = qty > 0 && margin >= .15;
        if (ok) approved.push([sku,kr,price,qty]);
        const status = !qty ? badge('在庫切れ',true) : ok ? badge('出品可') :
          button('raise-'+i,fmt(target)+'₩ に改定');
        return [jp+'<small>'+sku+' · '+qty+'点</small>',fmt(cost)+'円',fmt(price)+'₩',
          fmt(profit)+'₩<small>'+ (Math.floor(margin*1000)/10).toFixed(1)+'%</small>',status];
      });
      board.innerHTML = `<div class="demo-tools">
        ${field('rate','1円あたり', [9,9.5,10,10.5,11].map(n=>[n,n+'ウォン']),rate)}
        ${field('shipping','送料／点',[300,500,800,1200].map(n=>[n,n+'円']),shipping)}
        ${field('fee','販売手数料',[5,10,15,20].map(n=>[n,n+'%']),fee)}</div>
        <h3>韓国向け商品チェック <small>在庫あり・利益率15%以上で出品可</small></h3>
        ${table(['日本の商品','仕入値','販売価格','利益・利益率','判定／推奨価格'],rows)}
        <div class="decision"><div><b>出品可 ${approved.length}件 ／ 保留 ${goods.length-approved.length}件</b>
        <p>韓国語の商品名・SKU・販売価格・在庫数を出力します。</p></div>
        ${button('export','出品用CSVを保存',!approved.length)}</div>
        <details><summary>利益の試算と価格改定のルール</summary>
        <p>利益 ＝ 販売価格 −（仕入値 ＋ 送料）× 換算レート − 販売手数料。利益率は販売価格に対する割合です。仮のレートを使用し、税金・関税などは含みません。推奨価格は利益率15%を確保できる額を100ウォン単位で切り上げます。条件を変更すると、価格改定はリセットされます。</p></details>`;
    }
    render();
    return action => {
      if (action === 'export') {
        const csv = [['SKU','상품명','가격(KRW)','재고'],...approved].map(r=>r.join(',')).join('\r\n');
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
        link.download = 'KGT-sample-KR.csv';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        return approved.length+'件のサンプルCSVを作成しました。保留商品は含まれません。';
      }
      if (action.startsWith('raise-')) adjusted.add(Number(action.split('-')[1]));
      else {
        rate = Number(board.querySelector('#rate').value);
        shipping = Number(board.querySelector('#shipping').value);
        fee = Number(board.querySelector('#fee').value);
        adjusted.clear();
      }
      render();
      return '再判定しました。出品できる商品は'+approved.length+'件です。';
    };
  }

  const start = {'inventory-management':inventory,'line-reservation':reservation,'cross-border-ecommerce':commerce}[root.dataset.demo];
  let update = start();
  reset.hidden = false;
  root.addEventListener('click', event => {
    const target = event.target.closest('button[data-action]');
    if (!target || target.disabled) return;
    const action = target.dataset.action;
    if (action === 'reset') {
      update = start();
      feedback.textContent = '初期状態に戻しました。';
      return;
    }
    feedback.textContent = update(action);
    if (!target.isConnected) {
      const next = board.querySelector(`[data-action="${action}"]:enabled`) ||
        board.querySelector('.chosen') || board.querySelector('.decision button:enabled') || reset;
      next.focus({preventScroll:true});
    }
  });
  board.addEventListener('change', event => {
    const id = event.target.id;
    feedback.textContent = update(id);
    document.getElementById(id).focus({preventScroll:true});
  });
})();
