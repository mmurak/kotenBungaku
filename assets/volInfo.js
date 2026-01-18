const volInfo = [
			["https://dl.ndl.go.jp/pid/12450529/1/", "日本古典文学大辞典 第1巻（あ〜かほ）.pdf", 9, 358],
			["https://dl.ndl.go.jp/pid/12450536/1/", "日本古典文学大辞典 第2巻（かま〜こ）.pdf", 5, 355],
			["https://dl.ndl.go.jp/pid/12450542/1/", "日本古典文学大辞典 第3巻（さ〜せ）.pdf", 5, 338],
			["https://dl.ndl.go.jp/pid/12450552/1/", "日本古典文学大辞典 第4巻（そ〜の）.pdf", 5, 351],
			["https://dl.ndl.go.jp/pid/12450559/1/", "日本古典文学大辞典 第5巻（は〜め）.pdf", 5, 360],
			["https://dl.ndl.go.jp/pid/12450562/1/", "日本古典文学大辞典 第6巻（も〜を）.pdf", 7, 324],
];

function getFrameNoForContents(logicalPageForIndex) {
	let volNo;
	let frameNo;
/*
	if (logicalPageForIndex <= volInfo[1][3]) {	// Last page number for Vol.1
		volNo = 1;
		frameNo = Math.floor(logicalPageForIndex / 2);
		if (logicalPageForIndex > 377)  frameNo--;		// 落丁補正
		if (logicalPageForIndex > 877)  frameNo--;		// 落丁補正
		if (logicalPageForIndex > 949)  frameNo--;		// 落丁補正
	} else {
		volNo = 2;
		frameNo = Math.floor((logicalPageForIndex - (volInfo[1][3] + 1)) / 2);
	}
	return [volNo, frameNo];
*/
}

function getFrameNoForIndex(logicalPageForIndex) {
	return 203 - Math.floor(logicalPageForIndex / 2);
}