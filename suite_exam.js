/**
 * 共通テスト実戦演習 ＆ LegoSuite 全マシマシ統合モジュール
 * 対象: （4章体験型_関数と再帰）サイバーツリー・フラクタル工房
 */
(function initCh4RecursionSuite() {
    if (typeof LegoSuite === 'undefined') return;

    const sound = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : null;
    const APP_ID = 'ch4-recursion';
    const PASSCODE = 'ベースケースを忘れた再帰はスタックの彼方へ飛ぶニャ';

    let suiteScore = 0;
    const syncStampIfReady = () => {
        if (typeof LegoUI !== 'undefined' && LegoUI.recordStamp) {
            LegoUI.recordStamp(APP_ID, {
                title: 'サイバーツリー・フラクタル工房',
                chapter: 4,
                charName: 'フラクタル・ハッカー猫',
                bestScore: Math.max(1800, suiteScore),
                rank: suiteScore >= 2400 ? 'SSS' : 'AAA',
                passcode: PASSCODE
            });
        }
    };

    const suite = LegoSuite.create({
        appId: APP_ID,
        appTitle: 'サイバーツリー・フラクタル工房',
        chapter: 4,
        unitTitle: '関数の構造・スコープ ＆ 再帰呼び出し・ベースケース',
        charName: 'フラクタル・ハッカー猫',
        mascotSrc: './hacker_cat.png',
        mascotQuote: '関数は引数→処理→戻り値！再帰は終了条件（ベースケース）を忘れると爆発するニャ！',
        passcode: PASSCODE,
        sound,
        getScore: () => suiteScore,
        addScore: (pts) => {
            suiteScore += pts;
            if (suiteScore >= 1200) syncStampIfReady();
        },
        onMiss: () => {},
        jobLadder: [
            { minScore: 0, title: '関数見習いハッカー' },
            { minScore: 1000, title: 'スコープ見守り猫' },
            { minScore: 2200, title: '再帰コールツリー職人' },
            { minScore: 3400, title: 'フラクタル大魔導猫' }
        ],
        cramFormulas: [
            { head: '関数の入出力', body: '関数に渡す値＝引数（ひきすう） ／ 処理結果として返す値＝戻り値（返り値）！' },
            { head: '変数のスコープ', body: '関数内だけで有効＝ローカル変数 ／ プログラム全体で有効＝グローバル変数（同名でも別物!）' },
            { head: '再帰とベースケース', body: '自分自身を呼び出す関数＝再帰関数！終了条件（ベースケース）がないとスタックオーバーフロー！' },
            { head: '2分岐再帰の計算量', body: '1回で2回自分自身を呼ぶと深さdで枝数が約2倍ずつ急増（指数爆発：2^d）！' }
        ],
        diagnoseMistake: (q) => {
            if (['ア', 'イ', 'ウ'].includes(q.label)) {
                return { id: 'func_io', name: '引数⇔戻り値＆関数メリットうっかり症', tip: '入れるのが「引数」、返ってくるのが「戻り値」！再利用・保守性向上のため関数化する！' };
            }
            if (['エ', 'オ'].includes(q.label)) {
                return { id: 'scope_mix', name: 'ローカル⇔グローバル変数混同病', tip: '関数内で作った変数(ローカル)を変えても、関数外の同名グローバル変数は原則変わらない！' };
            }
            return { id: 'rec_base', name: '再帰ベースケース＆計算量見落とし症', tip: 'ベースケースで折り返して戻り値を掛け戻す！2分岐は深さ+1で呼び出し数が約2倍！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：関数の仕組み（引数・戻り値）＆ 変数のスコープ',
                badge: '関数ブラックボックスSVG・DNCLスコープ検証コード（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：引数と戻り値', body: '図1のとおり関数へ渡す入力が<b>引数</b>、処理後に呼び出し元へ返す出力が<b>戻り値</b>！' },
                    { head: 'STEP 2：DNCLスコープ追跡', body: '関数内の <code>rate ← 10</code> は<b>ローカル変数</b>！外側のグローバル変数 <code>rate = 5</code> とは別箱！' },
                    { head: 'STEP 3：計算結果を検算', body: '<code>calc_tax(200)</code> → <code>200 + 200 × 10 ÷ 100 = 220</code>。外の <code>rate</code> は <b>5</b> のまま！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        まとまった処理に名前を付けて独立させた部品を関数という。<strong>図1</strong>のように、呼び出し元から関数へ渡す値を <span class="ls-blank-chip" id="ls-chip-0">ア</span>、関数が処理を終えて呼び出し元へ返す結果を <span class="ls-blank-chip" id="ls-chip-1">イ</span> という。共通の処理を関数にまとめることで、同じコードを何度も書く手間が減り、修正や管理がしやすくなる（<span class="ls-blank-chip" id="ls-chip-2">ウ</span> や保守性の向上）。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">⚙️ 図1：関数の入出力構造 ＆ DNCLスコープ実験コード（表1：スコープ比較）</div>
                        <div class="ls-img-figure">
                            <img src="./hacker_cat.png" alt="フラクタル・ハッカー猫" class="ls-img-thumb">
                            <svg class="ls-svg-light" viewBox="0 0 350 96" style="flex:1;min-width:220px;" aria-label="関数ブラックボックス図">
                                <rect x="8" y="30" width="76" height="36" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
                                <text x="46" y="46" text-anchor="middle" font-size="9" font-weight="800" fill="#1e3a8a">［ア］</text>
                                <text x="46" y="59" text-anchor="middle" font-size="8" font-weight="700" fill="#1d4ed8">price = 200</text>
                                <path d="M84 48 L112 48" stroke="#2563eb" stroke-width="2.2"/>
                                <rect x="114" y="12" width="124" height="72" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
                                <text x="176" y="30" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">関数 calc_tax</text>
                                <text x="176" y="48" text-anchor="middle" font-size="8" font-weight="700" fill="#b45309">［エ］変数 rate ← 10</text>
                                <text x="176" y="64" text-anchor="middle" font-size="8" font-weight="800" fill="#78350f">200 + 200×10÷100</text>
                                <text x="176" y="78" text-anchor="middle" font-size="7.5" fill="#92400e">(外側のrate=5とは別物!)</text>
                                <path d="M238 48 L266 48" stroke="#16a34a" stroke-width="2.2"/>
                                <rect x="268" y="30" width="74" height="36" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.6"/>
                                <text x="305" y="46" text-anchor="middle" font-size="9" font-weight="800" fill="#14532d">［イ］</text>
                                <text x="305" y="59" text-anchor="middle" font-size="8.5" font-weight="800" fill="#15803d">［カ］</text>
                            </svg>
                        </div>
                        <div class="ls-fig-grid2" style="margin-top:8px;">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">DNCLプログラム</div>
                                <div class="ls-code-mock">関数 calc_tax(price):
    rate ← 10
    戻す price + price * rate ÷ 100
rate ← 5
ans ← calc_tax(200)
表示する(ans, rate)</div>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：変数の有効範囲（スコープ）</div>
                                <table class="ls-table">
                                    <thead><tr><th>種別</th><th>有効範囲</th></tr></thead>
                                    <tbody>
                                        <tr><td class="hl-blank">［エ］変数</td><td>定義した関数の中だけ</td></tr>
                                        <tr><td class="hl-blank">［オ］変数</td><td>プログラム全体で共有</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        変数を利用できる有効範囲をスコープといい、<strong>表1</strong>のとおり関数内だけで有効な変数を <span class="ls-blank-chip" id="ls-chip-3">エ</span> 変数、プログラム全体で有効な変数を <span class="ls-blank-chip" id="ls-chip-4">オ</span> 変数と呼ぶ。図1のDNCLプログラムを実行すると、<code>ans</code> には <span class="ls-blank-chip" id="ls-chip-5">カ</span> が代入され、最後に表示される関数外の <code>rate</code> の値は <span class="ls-blank-chip" id="ls-chip-6">キ</span> のままである。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：関数を呼び出すときに外部から関数へ渡す入力データ（図1左）', opts: ['引数', '戻り値', '添字', '定数'], ans: 0, hint: '関数に「引き渡す数（値）」と書いて何と読む？', exp: '呼び出し元から関数へ渡す値を<strong>引数</strong>（ひきすう）といいます。' },
                    { label: 'イ', title: '空欄［イ］：関数が計算を終えて呼び出し元へ返す出力データ（図1右）', opts: ['戻り値', '引数', '変数名', '仮定値'], ans: 0, hint: 'DNCLの「戻す 〜」で呼び出し元へ戻ってくる値（返り値）！', exp: '関数から呼び出し元へ返される処理結果を<strong>戻り値</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：同じ処理を関数に部品化することで高まるメリット', opts: ['再利用性', '冗長性', '揮発性', '不確実性'], ans: 0, hint: '1回作った部品を別画面や別箇所でも「何度も使い回せる」性質！', exp: '処理を関数化すると<strong>再利用性</strong>・可読性・保守性が大きく向上します。' },
                    { label: 'エ', title: '空欄［エ］：定義した関数の内部だけで有効な変数（表1）', opts: ['ローカル', 'グローバル', 'パブリック', 'ランダム'], ans: 0, hint: '局所的（Local）にその関数の中だけで生きる変数！', exp: '関数内部だけで有効で外へ影響しない変数を<strong>ローカル</strong>変数といいます。' },
                    { label: 'オ', title: '空欄［オ］：プログラム全体から参照できる変数（表1）', opts: ['グローバル', 'ローカル', 'テンポラリ', 'プライベート'], ans: 0, hint: '全体（Global）にまたがって有効な変数！', exp: 'プログラム全体で有効な変数を<strong>グローバル</strong>変数といいます。' },
                    { label: 'カ', title: '空欄［カ］：DNCLコードで ans ← calc_tax(200) を実行したときの戻り値', opts: ['220', '210', '200', '2000'], ans: 0, hint: '関数内の rate は 10！ 200 + 200 × 10 ÷ 100 を計算しよう！', exp: '関数内のローカル変数 rate=10 が使われ 200 + 20 ＝ <strong>220</strong> が戻ります。' },
                    { label: 'キ', title: '空欄［キ］：ans ← calc_tax(200) 実行後に表示される関数外の rate の値', opts: ['5', '10', '15', '220'], ans: 0, hint: '関数内の rate ← 10 はローカル変数なので外の rate は上書きされないよ！', exp: '関数外のグローバル変数 <code>rate</code> は影響を受けず <strong>5</strong> のまま表示されます。' }
                ]
            },
            {
                shortName: '類題2（応用）：再帰関数（ベースケース・スタック爆発 ＆ 階乗/ツリー計算量）',
                badge: '2分岐コールツリーSVG・階乗再帰トレース表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：再帰関数の生命線＝ベースケース', body: '自分自身を呼び出す関数が<b>再帰関数</b>！終了条件（<b>ベースケース</b>）がないと止まらず<b>スタックオーバーフロー</b>でクラッシュ！' },
                    { head: 'STEP 2：階乗再帰 fact(4) の巻き戻し', body: '表1のとおり <code>fact(1)=1</code> → <code>fact(2)=2×1=2</code> → <code>fact(3)=3×2=6</code> → <code>fact(4)=4×6=<b>24</b></code>！' },
                    { head: 'STEP 3：フラクタル2分岐の指数爆発', body: '図1のとおり深さ0(1回)→深さ1(+2回)→深さ2(+4回)で計<b>7回</b>！深さが1増えるごとに枝数は約<b>2倍</b>に爆発！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        フラクタル図形の描画や階乗計算のように、関数の定義の中で<strong>自分自身を呼び出す</strong>構造を <span class="ls-blank-chip" id="ls-chip-0">ア</span> 呼び出しという。この関数が無限に呼び出し続けてメモリ領域を使い果たす <span class="ls-blank-chip" id="ls-chip-1">イ</span> を防ぐには、必ず再帰を打ち切る終了条件（<span class="ls-blank-chip" id="ls-chip-2">ウ</span>）を記述しなければならない。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🌳 図1：2分岐フラクタル再帰（深さ2）の呼出ツリー ＆ 表1：階乗再帰 fact(4) トレース</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：draw(2) → 呼出回数は計［オ］回</div>
                                <svg class="ls-svg-light" viewBox="0 0 250 124" aria-label="再帰コールツリー">
                                    <rect x="92" y="8" width="66" height="22" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
                                    <text x="125" y="22" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1e3a8a">draw(2)</text>
                                    <line x1="108" y1="30" x2="66" y2="50" stroke="#475569" stroke-width="1.6"/>
                                    <line x1="142" y1="30" x2="184" y2="50" stroke="#475569" stroke-width="1.6"/>
                                    <rect x="34" y="50" width="64" height="22" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
                                    <text x="66" y="64" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">draw(1)左</text>
                                    <rect x="152" y="50" width="64" height="22" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
                                    <text x="184" y="64" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">draw(1)右</text>
                                    <line x1="52" y1="72" x2="34" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <line x1="80" y1="72" x2="96" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <line x1="170" y1="72" x2="154" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <line x1="198" y1="72" x2="216" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <rect x="10" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="34" y="106" text-anchor="middle" font-size="7.5" font-weight="800" fill="#14532d">draw(0)</text>
                                    <rect x="72" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="96" y="106" text-anchor="middle" font-size="7.5" font-weight="800" fill="#14532d">draw(0)</text>
                                    <rect x="130" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="154" y="106" text-anchor="middle" font-size="7.5" font-weight="800" fill="#14532d">draw(0)</text>
                                    <rect x="192" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="216" y="106" text-anchor="middle" font-size="7.5" font-weight="800" fill="#14532d">draw(0)</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：階乗 fact(n)（n=1で1を戻す）</div>
                                <table class="ls-table">
                                    <thead><tr><th>呼出</th><th>計算式</th><th>戻り値</th></tr></thead>
                                    <tbody>
                                        <tr><td>fact(1)</td><td>［ウ］到達</td><td>1</td></tr>
                                        <tr><td>fact(2)</td><td>2 × fact(1)</td><td>2</td></tr>
                                        <tr><td>fact(3)</td><td>3 × fact(2)</td><td>6</td></tr>
                                        <tr><td>fact(4)</td><td>4 × fact(3)</td><td class="hl-blank">［エ］</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>の階乗再帰関数 <code>fact(n)</code> に <code>n = 4</code> を渡すと、<code>fact(1)</code> で折り返して順に掛け戻され、最終的な戻り値は <span class="ls-blank-chip" id="ls-chip-3">エ</span> となる。また、<strong>図1</strong>のように1回の呼び出しで左右2回ずつ <code>draw(depth - 1)</code> を呼ぶフラクタルツリーで <code>draw(2)</code> を実行すると（<code>draw(0)</code> の終了判定呼び出しも含め）、関数の総呼び出し回数は <span class="ls-blank-chip" id="ls-chip-4">オ</span> 回となる。このように2分岐再帰では、深さ <code>depth</code> が1増えるごとに末端の枝の数は約 <span class="ls-blank-chip" id="ls-chip-5">カ</span> 倍へ指数関数的に増加する。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：関数の定義内部で自分自身の関数を呼び出す手法', opts: ['再帰', '並列', '逐次', '同期'], ans: 0, hint: '英語の Recursion！マトリョーシカのように再び自分へ帰ってくる呼び出し！', exp: '自分自身を呼び出して問題を縮小しながら解く手法を<strong>再帰</strong>呼び出しといいます。' },
                    { label: 'イ', title: '空欄［イ］：終了条件がなく無限再帰を起こしたときのメモリあふれエラー', opts: ['スタックオーバーフロー', 'ゼロ除算エラー', '文字化けエラー', 'パケット欠損'], ans: 0, hint: '呼び出し履歴を積む「スタック」領域があふれる（オーバーフロー）エラー！', exp: '呼び出し履歴のスタック領域が満杯になって停止する異常が<strong>スタックオーバーフロー</strong>です。' },
                    { label: 'ウ', title: '空欄［ウ］：再帰呼び出しを止めて折り返すための終了条件（例：depth=0）', opts: ['ベースケース', 'ループ変数', 'ヘッダ領域', 'デフォルト値'], ans: 0, hint: '再帰の土台・基底（Base）となって呼び出しを終わらせる条件！', exp: '再帰を終了させて値を返す基底条件を<strong>ベースケース</strong>といいます。' },
                    { label: 'エ', title: '空欄［エ］：表1の階乗再帰関数 fact(4) の最終的な戻り値（4×3×2×1）', opts: ['24', '10', '12', '16'], ans: 0, hint: '4 × fact(3) ＝ 4 × 6 ＝ ？', exp: 'fact(4) ＝ 4 × 3 × 2 × 1 ＝ <strong>24</strong> です。' },
                    { label: 'オ', title: '空欄［オ］：図1の draw(2) で draw(0) も含めた関数の総呼び出し回数', opts: ['7', '4', '6', '8'], ans: 0, hint: '図1の四角い箱の数を上から数えよう！（1個 ＋ 2個 ＋ 4個）', exp: '深さ2(1回) ＋ 深さ1(2回) ＋ 深さ0(4回) ＝ 合計 <strong>7回</strong> です。' },
                    { label: 'カ', title: '空欄［カ］：2分岐再帰で深さ depth が1増えるごとの末端の枝数の増え方', opts: ['2', '1', '0.5', '10'], ans: 0, hint: '1本が左右の2本に分かれる → 深さ+1で 2倍 → 4倍 → 8倍！', exp: '各枝が2つに分岐するため、深さが1増えるごとに末端数は <strong>2倍</strong>（2^d）に急増します。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'rec-rp1', tab: '答案1：ベースケース消し爆発', student: '💀 無茶ぶりハッカー猫の答案',
                intro: '安全装置（ベースケース）を外した再帰関数を動かして大爆発！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'フラクタルツリーを描く再帰関数 drawBranch(depth) を作成したニャ。', isWrong: false },
                    { text: 'if (depth = 0) return の終了条件はコードが短くなるので削除しても勝手に止まるニャ！', isWrong: true },
                    { text: '終了条件がないと depth が -1, -2... と永遠に続いてスタックオーバーフローになるニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 再帰関数の絶対ルールを叩き込め！',
                tsukkomiOpts: [
                    'ベースケース（終了条件）が無い再帰は永遠に止まらずスタックオーバーフローで落ちる！',
                    '再帰関数は深さ100になるとコンピュータが自動で終了条件を書き足してくれる！',
                    'depth - 1 の代わりに depth + 1 にすれば0に近づいて安全に止まる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'rec_base', name: 'ベースケース消去爆発病', tip: '再帰には「終了条件（ベースケース）」と「終了条件へ近づく引数変化」の2点が必須！' },
                exp: 'ベースケースが無い再帰は無限呼び出しとなり<strong>スタックオーバーフロー</strong>を起こします！'
            },
            {
                id: 'rec-rp2', tab: '答案2：ローカル変数が外を壊す？', student: '🐱 スコープ迷子猫の答案',
                intro: '関数内のローカル変数と外のグローバル変数を同じ箱だと思い込んでいる！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '関数の外でグローバル変数 x ← 10 を定義し、別の関数 f() を呼び出したニャ。', isWrong: false },
                    { text: '関数 f() の中でローカル変数 x ← 999 を代入したから、外の x も必ず 999 に変わるニャ！', isWrong: true },
                    { text: 'ローカル変数のスコープは関数内限定なので、関数外の x は 10 のまま保たれるニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 変数のスコープルールをビシッと教えろ！',
                tsukkomiOpts: [
                    '関数内のローカル変数は外の同名変数とは別物！関数外の x は 10 のまま変わらない！',
                    '同じ名前の変数を関数内で使うとコンピュータが必ず物理破壊される！',
                    '関数内の変数を変えると外の x は 10 + 999 = 1009 に足し算される！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'scope_mix', name: 'ローカル⇔グローバル変数混同病', tip: 'ローカル変数のスコープはその関数内だけ！外側の変数を汚さないのが関数の強み！' },
                exp: '関数内のローカル変数は独立しているため、外の <code>x</code> は <strong>10のまま</strong> です。'
            },
            {
                id: 'rec-rp3', tab: '答案3：深さ20＝20本？', student: '🌳 楽観盆栽猫の答案',
                intro: '2分岐再帰ツリーの計算量（指数爆発）を甘く見てブラウザをフリーズさせた！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '1回の呼び出しで左右2本の枝を生やす再帰ツリーで深さ depth=20 を設定したニャ。', isWrong: false },
                    { text: '深さが20だから生える末端の枝もたった 20×2 ＝ 40本くらいで一瞬で描けるはずニャ！', isWrong: true },
                    { text: '実際には 2²⁰ ＝ 約104万本もの枝が生成される指数関数的な計算量になるニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 2分岐再帰の指数爆発を指摘せよ！',
                tsukkomiOpts: [
                    '2分岐の深さ20は 2×20 ではなく 2の20乗（約104万本）！指数爆発で激重になる！',
                    '再帰関数は深さが増えても常に枝の合計は10本以下に自動で抑えられる！',
                    '2分岐再帰の末端数は 20 + 2 ＝ 22本なのでまったく問題ない！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'rec_base', name: '指数爆発甘く見すぎ症候群', tip: '2分岐再帰は深さdで 2^d 本！d=10で1024本、d=20で約104万本！' },
                exp: '2分岐再帰は深さが1増えるごとに2倍（<strong>2^d</strong>）になるため、深さ20で約104万本へ爆発します！'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '関数', text: '関数を呼び出すとき関数へ渡す入力データの名称は？', o: ['引数', '戻り値', '添字', '配列'], a: 0 },
                { tag: '関数', text: '関数が処理結果として呼び出し元へ返す値は？', o: ['戻り値', '引数', '定数', '仮変数'], a: 0 },
                { tag: 'スコープ', text: '定義した関数の中だけで有効な変数を何という？', o: ['ローカル変数', 'グローバル変数', '配列変数', '静的引数'], a: 0 },
                { tag: '再帰', text: '関数の中で自分自身を呼び出す手法を何という？', o: ['再帰呼び出し', '順次呼び出し', '並列呼び出し', '外部参照'], a: 0 },
                { tag: '再帰', text: '再帰呼び出しを終了させる条件（例: depth=0）を何という？', o: ['ベースケース', 'インデント', 'トレース表', 'パケット'], a: 0 },
                { tag: 'エラー', text: '無限再帰で呼び出し履歴メモリがあふれるエラーは？', o: ['スタックオーバーフロー', '範囲外参照', '文字化け', 'ゼロ除算'], a: 0 },
                { tag: '階乗', text: '階乗再帰関数 fact(4) = 4×3×2×1 の戻り値は？', o: ['24', '10', '12', '16'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 関数の入出力', q: '関数に「渡す値」と関数が「返す値」の正しい組合せは？', choices: ['① 渡す=戻り値 / 返す=引数', '② 渡す=引数 / 返す=戻り値', '③ 渡す=添字 / 返す=定数', '④ 両方ともグローバル変数'], ans: 1, exp: '入力＝引数（ひきすう）、出力＝戻り値（返り値）！' },
            { badge: 'LIVE Q2 // スコープ', q: '関数内部で定義したローカル変数が有効な範囲（スコープ）は？', choices: ['① その関数の中だけ', '② プログラム全体', '③ 隣の関数の中だけ', '④ OS全体'], ans: 0, exp: 'ローカル変数はその関数内限定！外側の同名グローバル変数を壊さない！' },
            { badge: 'LIVE Q3 // 再帰の必須条件', q: '再帰関数が無限ループせず正しく止まるために必須の終了条件を何という？', choices: ['① ベースケース', '② テストケース', '③ エッジケース', '④ スイッチ文'], ans: 0, exp: '終了条件（ベースケース）が無いとスタックオーバーフローで停止する！' },
            { badge: 'LIVE Q4 // 階乗トレース', q: 'fact(n) が n=1 で1を返し、それ以外は n × fact(n-1) を返す。fact(4) は？', choices: ['① 10', '② 16', '③ 24', '④ 120'], ans: 2, exp: '4 × 3 × 2 × 1 ＝ 24！' },
            { badge: 'LIVE Q5 // 2分岐計算量', q: '1回で左右2回再帰するツリーで深さを10→11へ1増やすと、末端の枝数は何倍？', choices: ['① +1本増えるだけ', '② 約2倍に増える', '③ 約10倍に増える', '④ 半分に減る'], ans: 1, exp: '2^10(1024) → 2^11(2048) と、深さ+1で枝数は2倍に指数爆発する！' }
        ]
    });

    window.appExamSuite = suite;
    const bindBtns = () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
        document.querySelectorAll('[data-suite-open="mock"]').forEach((b) => b.addEventListener('click', () => suite.openMock()));
        document.querySelectorAll('[data-suite-open="hub"]').forEach((b) => b.addEventListener('click', () => suite.openHub()));
    };
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindBtns);
    else bindBtns();
})();
