class GlobalManager {
	constructor() {
		// 五十音順検索／ページ番号入力／先頭の漢字入力関連の要素タグと選択時の処理
		this.textEntry = document.getElementById("TextEntry");
		this.textEntry.addEventListener("focus", () => {this.textEntry.select();});
		this.pageEntry = document.getElementById("PageEntry");
		this.pageEntry.addEventListener("focus", () => {this.pageEntry.select();});

		this.openMainContents = document.getElementById("OpenMainContents");
		this.openMainContents.addEventListener("click", () => { phoneticSearch(); this.textEntry.focus(); });
		this.openIndexPage = document.getElementById("OpenIndexPage");
		this.openIndexPage.addEventListener("click", () => { indexSearch(); this.textEntry.focus(); });
		this.openDirect = document.getElementById("OpenDirect");
		this.openDirect.addEventListener("click", () => { directOpen(); this.pageEntry.focus(); });

		// Escape キー押下時にフォーカスがあるフィールドを消去する。
		document.addEventListener("keydown", (evt) => {
			if (evt.key == "Escape") {
				if (isElementFocused(this.textEntry)) {
					eraseTextEntry();
				} else if (isElementFocused(this.pageEntry)) {
					erasePageEntry();
				}
			}
		});

		// 五十音順検索フィールドでEnterキーが押下された際、検索処理を実行する。
		this.textEntry.addEventListener("keydown", (evt) => {
			if (evt.key === "Enter" && !evt.isComposing) {
				evt.preventDefault();
				if (evt.shiftKey) {
					indexSearch();
				} else {
					phoneticSearch();
				}
				this.textEntry.focus();
			}
		});

		// ページ番号入力フィールドでEnterキーが押下された際、該当ページを表示する。
		this.pageEntry.addEventListener("keydown", (evt) => {
			if (evt.key === "Enter" && !evt.isComposing) {
				evt.preventDefault();
				directOpen();
				this.pageEntry.focus();
			}
		});

		// 各種情報ドロップダウンボックスが選択された際、適切な処理を実行する。
		this.dossiers = document.getElementById("Dossiers");
		this.dossiers.addEventListener("change", (evt) => {
			dossierSelected();
		});

		// 汎用出力領域
		this.displayArea = document.getElementById("DisplayArea");

		// 各種の定数
		this.REMOTEIDX = 0;
		this.LOCALIDX = 1;
		this.OFFSET = 2;
		this.FRAMEMAX = 3;
		this.MAXITEMS = 50;
	}
}
/****************************************
 * トップレベル
 *****************************************/
const G = new GlobalManager();
const R = new RegulatorNeo();
displayManual();
G.textEntry.focus();

/*
for (let j = 0; j < volumes.length; j++) {
	for (let i = 1; i < volumes[j].length; i++) {
		m = volumes[j][i].match(/[ゃゅょっぁぃぅぇぉ]/);
		if (m) console.log(volumes[j][i]);
		if (R.compare(volumes[j][i-1], volumes[j][i]) >= 0) console.log(volumes[j][i]);
	}
}
for (let i = 1; i < indexData.length; i++) {
		m = indexData[i].match(/[ゃゅょっぁぃぅぇぉ]/);
		if (m) console.log(indexData[i]);
	if (R.compare(indexData[i-1], indexData[i]) >= 0) console.log(indexData[i]);
}
*/
/****************************************
 * 五十音順検索処理
 *****************************************/
function phoneticSearch() {
	let target = G.textEntry.value;
	target = target.replace(/[ァ-ン]/g, (s) => {
		return String.fromCharCode(s.charCodeAt(0) - 0x60);
	});
	let vol = volumes.length - 1;
	while (vol >= 0) {
		if (R.compare(target, volumes[vol][0]) >= 0)  break;
		vol--;
	}
	let idx = volumes[vol].length - 1;
	while (R.compare(target, volumes[vol][idx]) < 0) {
		idx--;
	}
	windowOpen(volInfo[vol][G.REMOTEIDX] + (volInfo[vol][G.OFFSET] + idx), "本文ページ");
}

/****************************************
 * 索引ページ検索処理
 *****************************************/
function indexSearch() {
	let target = G.textEntry.value;
	target = target.replace(/[ァ-ン]/g, (s) => {
		return String.fromCharCode(s.charCodeAt(0) - 0x60);
	});
	let idx = indexData.length - 1;
	while (R.compare(target, indexData[idx]) < 0) {
		idx--;
	}
	idx = 320 - idx;
	windowOpen(volInfo[5][G.REMOTEIDX] + idx, "索引ページ");
}

// 五十音順検索欄の内容を消去する。
function eraseTextEntry() {
	G.textEntry.value = "";
	displayManual();
	G.textEntry.focus();
}

/****************************************
 * ページ番号直接入力による本文表示処理
 *****************************************/
function directOpen() {
	const value = G.pageEntry.value.replace(/[０-９]/g, m=>'０１２３４５６７８９'.indexOf(m));;
	if (value == "")  return;
	const m = value.match(/^\s*(\d)\D+(\d+)\s*$/);
	if (!m) {
		alert("巻数とページ数を区切って入力してください（区切り文字には空白や記号が使用可能です）。");
		G.pageEntry.value = "";
		return;
	}
	if ((m[1] < 1) || (m[1] > 6)) {
		alert("巻数は1〜6を指定してください。");
		G.pageEntry.value = "";
		return;
	}
	const vol = Number(m[1]) - 1;
	const frame = Math.floor((Number(m[2]) - 2) / 2) + volInfo[vol][G.OFFSET];
	windowOpen(volInfo[vol][G.REMOTEIDX] + frame, "ページ直接");
}

// ページ入力欄の内容を消去する。
function erasePageEntry() {
	G.pageEntry.value = "";
	displayManual();
	G.pageEntry.focus();
}

/****************************************
 * ウィンドウオープン処理
 *****************************************/

function windowOpen(uri, title) {
	window.open(uri, title);
	G.textEntry.focus();
}

/****************************************
 * 各種の細々した処理
 *****************************************/

// 指定した要素にフォーカスがあるかどうかを判定する処理
function isElementFocused(elem) {
	return document.activeElement === elem && document.hasFocus();
}

/****************************************
 * 各種情報および使用方法
 *****************************************/

// 各種資料が選択された際の処理
function dossierSelected() {
	const idx = G.dossiers.selectedIndex;
	switch (idx) {
		case 1:
			windowOpen(volInfo[0][G.REMOTEIDX] + "4", "序");
			break;
		case 2:
			windowOpen(volInfo[0][G.REMOTEIDX] + "5", "凡例");
			break;
		case 3:
			windowOpen(volInfo[0][G.REMOTEIDX] + "6", "執筆者一覧");
			break;
		case 4:
			windowOpen(volInfo[5][G.REMOTEIDX] + "5", "正誤表");
			break;
		case 5:
			complexKanjis();
			break;
		case 6:
			kanamojis();
			break;
		default:
	}
	G.dossiers.selectedIndex = 0;
}

// 難音訓一覧が選択された際、汎用出力領域に表示される内容
function complexKanjis() {
	let pad = "<h3>難音訓一覧</h3>";
	pad += "<ul>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+190, \"難音訓一覧\")'>一画〜三画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+191, \"難音訓一覧\")'>四画〜六画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+192, \"難音訓一覧\")'>七画〜八画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+193, \"難音訓一覧\")'>九画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+194, \"難音訓一覧\")'>十画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+194, \"難音訓一覧\")'>十画〜十一画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+195, \"難音訓一覧\")'>十二画〜十三画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+196, \"難音訓一覧\")'>十四画〜十七画</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+197, \"難音訓一覧\")'>十八画〜</a></li>";
	pad += "</ul>";
	G.displayArea.innerHTML = pad;
}

// 仮名字体総覧が選択された際、汎用出力領域に表示される内容
function kanamojis() {
	let pad = "<h3>仮名字体総覧（片仮名・平仮名）小林芳規編</h3>";
	pad += "<ul>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+198, \"難音訓一覧\")'>片仮名（九世紀）</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+199, \"難音訓一覧\")'>片仮名（十世紀）</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+201, \"難音訓一覧\")'>片仮名（十一〜十二世紀、鎌倉時代、南北朝時代）</a></li>";
	pad += "<li><a href='javascript:windowOpen(volInfo[5][G.REMOTEIDX]+202, \"難音訓一覧\")'>平仮名</a></li>";
	pad += "</ul>";
	G.displayArea.innerHTML = pad;
}


// 使用方法を表示する。
function displayManual() {
	let message = "<h3>使用方法</h3>";
	message += "<ul>";
	message += "<li>見出し項目として記載されているページを開く場合";
	message += "<ul>";
	message += "<li>［50音順検索］欄にひらがなで検索語を入力し、［本文を表示］を押すか、Enterキーを押下してください。本文の該当ページが別タブで開きます。</li>";
	message += "</ul></li>"
	message += "<li>索引ページを介してページを開く場合";
	message += "<ol>";
	message += "<li>［50音順検索］欄にひらがなで検索語を入力し、［索引ページを表示］を押すか、Shift+Enterキーを押下してください。これで第6巻に掲載されている索引の該当ページが別タブ（Shift+Enterの場合は別ウィンドウ）で開きます。</li>";
	message += "<li>表示された索引ページから、調べたい項目を見つけ出し、掲載されている巻数（四角で囲まれています）とページ数を調べます（下付き数字は段数です）。</li>";
	message += "<li>［本文ページ］欄に巻数とページ数を区切って入力し（数字以外は区切り文字として認識されます）、［指定ページを表示］ボタンを押すか、Enterキーを押してください。本文の該当ページが別タブで開きます。</li>";
	message += "</ol></li>"
	message += "<li>その他の読み物";
	message += "<ul>";
	message += "<li>［各種情報］のドロップダウンボックスから指定します。</li>";
	message += "</ul></li>"
	message += "</ul>";
	G.displayArea.innerHTML = message;
}

