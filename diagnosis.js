(() => {
  const topics = [
    {
      name: 'Excelの集計',
      question: '複数のExcelを開いて、一つの表にまとめる作業はどのくらい負担ですか？',
      example: '例：毎月、拠点ごとの売上表から必要な列をコピーする。',
      title: '集計のたびにコピーする列を決める',
      first: '直近の集計表を一つ選び、元のファイルと見比べてください。毎回使う列だけ、見出しと日付の書き方を統一します。',
      next: '拠点別のファイルを同じフォルダに入れ、集計表を更新するだけで売上がまとまるようにできます。まずは先月の合計と照合しましょう。',
      link: ['/column/excel-to-system.html', 'Excelを使い続けるか、移行するか']
    },
    {
      name: '二重入力・帳票作成',
      question: '同じ情報を、別の台帳や書類に入力し直すのはどのくらい負担ですか？',
      example: '例：注文メールの品名や数量を、受注表と請求書の両方に入力する。',
      title: '受注から請求まで、入力元を一つにする',
      first: '注文を一件選び、受注表・納品書・請求書で重複する項目に印を付けます。どの表を正しいデータとして使うか決めましょう。',
      next: '受注番号を指定すれば、取引先ごとの書式に明細が入り、担当者は金額の確認と送付に集中できます。',
      link: ['/column/invoice-automation.html', '請求書の作成手順を見直す']
    },
    {
      name: '引き継ぎ・日報',
      question: '担当者が不在のとき、仕事の進み具合を調べるのはどのくらい負担ですか？',
      example: '例：誰がどこまで対応したか分からず、個人のメールや紙の日報を探す。',
      title: '担当者が休んでも続きが分かる記録を残す',
      first: '今動いている案件を一つ選び、担当者・現在の状態・次の作業・期限を共有表に書きます。別の人がそのまま引き継げるか確かめてください。',
      next: '現場が入力した日報を案件の履歴に反映し、未完了の作業だけを翌日の一覧に残せます。',
      link: ['/column/manufacturing-daily-report.html', '日報に残す項目を確認する']
    },
    {
      name: '在庫・出荷',
      question: '今ある在庫で、どの注文まで出荷できるか確認するのはどのくらい負担ですか？',
      example: '例：先約分を差し引くため、倉庫に電話して受注表と照合する。',
      title: '棚の在庫と、新しく受注できる数を分ける',
      first: 'よく出荷する商品一つで、棚の数と、受注済みで未出荷の数を並べます。差し引いた数を営業と倉庫で共有しましょう。',
      next: '注文順に在庫を確保し、不足数を仕入れ担当に示します。入荷時には出荷できる注文を自動で判定できます。',
      link: ['/cases/inventory-management.html#demo-title', '注文の振り分けを体験する']
    },
    {
      name: '予約・日程調整',
      question: '予約を受けるたびに、担当者の予定や空き時間を確認するのはどのくらい負担ですか？',
      example: '例：電話予約のあと、ネットの予約枠を手作業で閉じる。',
      title: '電話とネットで同じ空き枠を使う',
      first: '担当者一人の一日分を選び、予約時間に準備・片付けも含めて、次に受付できる時刻を整理します。',
      next: '電話で予定を登録した時点で重なるネット予約を止め、変更後の日時を確認メッセージに反映できます。',
      link: ['/cases/line-reservation.html#demo-title', '予約の重複防止を体験する']
    },
    {
      name: '問い合わせ対応',
      question: '複数の窓口で、返信が済んでいない問い合わせを探すのはどのくらい負担ですか？',
      example: '例：メールとSNSを行き来して、他の人がすでに返信したか確認する。',
      title: '返信待ちの問い合わせを一覧にする',
      first: '直近一週間の問い合わせに、受付日・担当者・返信期限・対応状況を付けてみてください。期限が近い未返信のものから確認します。',
      next: '窓口をまたいで対応状況を共有し、担当者のいない問い合わせや返信期限を過ぎたものを先に表示できます。',
      link: ['/column/inquiry-management.html', '返信漏れを防ぐ管理方法を読む']
    },
    {
      name: '販売価格・商品登録',
      question: '販売先ごとに価格を計算し、商品情報を登録するのはどのくらい負担ですか？',
      example: '例：送料や手数料が変わるたびに、商品ごとの利益を計算し直す。',
      title: '値付けのルールを決め、確認が必要な商品を絞る',
      first: '主力商品を三つ選び、仕入値・送料・販売手数料を同じ表に並べます。最低限確保したい利益率を決めましょう。',
      next: '送料や為替が変わったとき、利益率が基準を下回る商品や在庫切れの商品を保留し、条件を満たす商品だけを出力できます。',
      link: ['/cases/cross-border-ecommerce.html#demo-title', '出品前の利益チェックを体験する']
    }
  ];
  const labels = ['大きな負担がある','少し負担がある','ほとんど負担はない','この業務はない'];
  const byId = id => document.getElementById(id);
  const answers = [];
  let step = 0;
  const form = byId('questions');
  const results = byId('results');
  const choices = byId('answers');
  const radios = labels.map((text, i) => {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'burden';
    radio.value = i;
    radio.required = true;
    label.append(radio, text);
    choices.append(label);
    return radio;
  });

  function focusPanel(id) {
    byId(id).focus({preventScroll:true});
    byId('check').scrollIntoView({block:'start', behavior:'instant'});
  }
  function showQuestion(moveFocus = true) {
    document.querySelector('.guide p').innerHTML = '最近の仕事を思い出して、<br>近いものを選んでください。';
    results.hidden = true;
    form.hidden = false;
    const topic = topics[step];
    byId('topic').textContent = topic.name;
    byId('count').textContent = (step + 1) + ' / ' + topics.length;
    byId('check-progress').value = step + 1;
    byId('prompt').textContent = topic.question;
    byId('example').textContent = topic.example;
    radios.forEach((radio,i) => { radio.checked = answers[step] === i; });
    byId('back').disabled = step === 0;
    byId('next').disabled = answers[step] === undefined;
    byId('next').textContent = step === topics.length - 1 ? '診断結果を見る →' : '次の質問へ →';
    if (moveFocus) focusPanel('prompt');
  }

  function showResult() {
    form.hidden = true;
    results.hidden = false;
    const ranked = topics.map((topic,i) => ({...topic, burden:answers[i]}))
      .filter(item => item.burden < 2).sort((a,b) => a.burden - b.burden);
    const allAbsent = answers.every(answer => answer === 3);
    const top = ranked[0];
    const tied = ranked.filter(item => item.burden === top?.burden).length;
    byId('headline').textContent = top
      ? (tied > 1 ? '優先して見直す候補は'+tied+'件です' : 'まずは「'+top.name+'」から')
      : (allAbsent ? '今回の項目に当てはまる業務はありませんでした' : '今のやり方を続けながら、変化を記録しましょう');
    byId('reason').textContent = top
      ? '「'+labels[top.burden]+'」と答えた業務を先に表示しています。'+
        (tied > 1 ? '同じ負担なら、関わる人が多い作業から一つ選んでみましょう。' : 'まずは一つの作業で試してみましょう。')
      : (allAbsent ? '一週間のうち、誰かに確認するために手を止めた場面を書き出してみてください。' :
        '回答の範囲では大きな見直しを急ぐ必要はなさそうです。処理件数や担当者が増えたら、作業時間と手戻りを一週間記録してみてください。');
    const plans = byId('plans');
    plans.replaceChildren();
    function setMail(topic) {
      const body = ['KGT ご担当者様','', '業務改善診断を見て、相談したいことがあります。',
        topic ? '相談したい業務：'+topic.name+'（'+labels[topic.burden]+'）' : '相談したい業務：',
        '現在の進め方：','困っていること：','','会社名・お名前：'].join('\r\n');
      byId('mail').href = 'mailto:info@gutae.dev?subject='+encodeURIComponent('業務改善のご相談')+'&body='+encodeURIComponent(body);
      byId('mail').textContent = topic ? topic.name+'を相談する →' : 'メールで無料相談 →';
    }
    document.querySelector('.guide p').textContent = top ? 'まずは一つ、今週試せることから始めましょう。' : 'お疲れさまでした！';
    setMail(top);
    ranked.forEach((topic,i) => {
      const panel = document.createElement('details');
      panel.name = 'plan';
      panel.open = i === 0;
      panel.innerHTML = `<summary>${topic.name}<small>${labels[topic.burden]}</small></summary>
        <h3>${topic.title}</h3><p>${topic.first}</p>
        <h4>仕組みにすると</h4><p>${topic.next}</p>
        <a href="${topic.link[0]}">${topic.link[1]} →</a>`;
      panel.addEventListener('toggle', () => {
        if (panel.open && plans.contains(panel)) setMail(topic);
      });
      plans.append(panel);
    });
    if (!top) plans.innerHTML = '<a href="/systems.html">ほかの業務改善の例を見る →</a>';
    focusPanel('headline');
  }
  choices.addEventListener('change', event => {
    answers[step] = Number(event.target.value);
    byId('next').disabled = false;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (answers[step] === undefined) return;
    if (step === topics.length - 1) showResult();
    else { step++; showQuestion(); }
  });
  byId('back').onclick = () => { if (step) { step--; showQuestion(); } };
  byId('edit').onclick = () => { step = 0; showQuestion(); };
  byId('restart').onclick = () => { answers.length = 0; step = 0; showQuestion(); };
  showQuestion(false);
})();
